
import React, { useState, useEffect, useMemo } from 'react';
import { Flashcard, ViewState } from './types';
import Navigation from './components/Navigation';
import CardCreator from './components/CardCreator';
import FlashcardItem from './components/FlashcardItem';
import Player from './components/Player';
import { Search, Filter, BookOpen } from 'lucide-react';

const App: React.FC = () => {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [showOnlyMarked, setShowOnlyMarked] = useState(false);

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('lingoflash_cards');
    if (saved) {
      try {
        setCards(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved cards", e);
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('lingoflash_cards', JSON.stringify(cards));
  }, [cards]);

  const addCard = (card: Flashcard) => {
    setCards([card, ...cards]);
    setCurrentView('dashboard');
  };

  const toggleMarked = (id: string) => {
    setCards(cards.map(c => c.id === id ? { ...c, isMarked: !c.isMarked } : c));
  };

  const deleteCard = (id: string) => {
    if (window.confirm('Delete this flashcard?')) {
      setCards(cards.filter(c => c.id !== id));
    }
  };

  const filteredCards = useMemo(() => {
    return cards.filter(c => {
      const matchesSearch = c.word.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           c.translation.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesMarked = showOnlyMarked ? c.isMarked : true;
      return matchesSearch && matchesMarked;
    });
  }, [cards, searchQuery, showOnlyMarked]);

  const playlist = useMemo(() => cards.filter(c => c.isMarked), [cards]);

  return (
    <div className="min-h-screen pb-24 md:pt-20">
      <Navigation 
        currentView={currentView} 
        onNavigate={setCurrentView} 
        playlistCount={playlist.length}
      />

      <main className="container mx-auto px-4 py-8">
        {currentView === 'dashboard' && (
          <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold">My Library</h1>
                <p className="text-slate-500">Managing {cards.length} cards in total</p>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <div className="relative flex-1 min-w-[240px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search words..."
                    className="w-full pl-10 pr-4 py-2 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                  />
                </div>
                <button 
                  onClick={() => setShowOnlyMarked(!showOnlyMarked)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-medium transition-all ${
                    showOnlyMarked 
                    ? 'bg-amber-50 border-amber-200 text-amber-600' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Filter size={18} />
                  <span>Marked Only</span>
                </button>
              </div>
            </header>

            {filteredCards.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredCards.map(card => (
                  <FlashcardItem 
                    key={card.id} 
                    card={card} 
                    onToggleMarked={toggleMarked}
                    onDelete={deleteCard}
                    onPlay={(c) => {
                      // Simple preview could be added here
                      console.log("Play preview", c);
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 glass rounded-[2rem] border border-dashed border-slate-300">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-4">
                  <BookOpen size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-800">No cards found</h3>
                <p className="text-slate-500 mb-6">Start by creating your first AI flashcard.</p>
                <button 
                  onClick={() => setCurrentView('create')}
                  className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                >
                  Create New Card
                </button>
              </div>
            )}
          </div>
        )}

        {currentView === 'create' && (
          <CardCreator onAddCard={addCard} />
        )}

        {currentView === 'player' && (
          <Player 
            playlist={playlist} 
            onFinish={() => {
              alert('Playlist finished! Great job.');
              setCurrentView('dashboard');
            }} 
          />
        )}
      </main>

      {/* Decorative background elements */}
      <div className="fixed top-[-10%] left-[-5%] w-[40%] h-[40%] bg-indigo-100/30 rounded-full blur-[120px] -z-10 animate-pulse"></div>
      <div className="fixed bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-violet-100/30 rounded-full blur-[120px] -z-10"></div>
    </div>
  );
};

export default App;
