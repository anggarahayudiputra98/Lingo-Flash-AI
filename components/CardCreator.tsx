
import React, { useState } from 'react';
import { generateCardContent, generateCardImage, generateCardAudio } from '../services/geminiService';
import { Flashcard } from '../types';
import { Sparkles, Loader2, Plus, ArrowRight } from 'lucide-react';

interface CardCreatorProps {
  onAddCard: (card: Flashcard) => void;
}

const CardCreator: React.FC<CardCreatorProps> = ({ onAddCard }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');

  const handleAiGenerate = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    try {
      setLoadingStep('Generating content...');
      const content = await generateCardContent(prompt);
      
      setLoadingStep('Creating visual representation...');
      const imageUrl = await generateCardImage(content.word, content.sentence);
      
      setLoadingStep('Synthesizing speech...');
      const audioBase64 = await generateCardAudio(`${content.word}. ... ${content.sentence}`);

      const newCard: Flashcard = {
        id: crypto.randomUUID(),
        ...content,
        imageUrl,
        audioBase64,
        isMarked: true,
        createdAt: Date.now(),
      };

      onAddCard(newCard);
      setPrompt('');
    } catch (error) {
      console.error(error);
      alert('Failed to generate card. Please try again.');
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 p-4">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">Create New Cards</h1>
        <p className="text-slate-500">Use AI to instantly build rich flashcards with images and audio.</p>
      </div>

      <div className="glass rounded-3xl p-6 shadow-sm border border-slate-200">
        <div className="flex flex-col gap-4">
          <label className="text-sm font-semibold text-slate-700">Topic, Word, or Theme</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. 'Coffee Shop' or 'Entrepreneurship'"
              className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/50"
              onKeyDown={(e) => e.key === 'Enter' && handleAiGenerate()}
              disabled={isLoading}
            />
            <button
              onClick={handleAiGenerate}
              disabled={isLoading || !prompt.trim()}
              className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  <span>Generate AI</span>
                </>
              )}
            </button>
          </div>
          {isLoading && (
            <div className="text-center animate-pulse">
              <span className="text-sm text-indigo-600 font-medium">{loadingStep}</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 glass rounded-2xl border border-slate-100 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Plus size={24} />
          </div>
          <h3 className="font-bold">Manual Entry</h3>
          <p className="text-xs text-slate-500">Prefer doing it yourself? Add word and definitions manually.</p>
          <button className="mt-2 text-indigo-600 text-sm font-bold flex items-center gap-1">
            Coming Soon <ArrowRight size={14} />
          </button>
        </div>
        <div className="p-6 glass rounded-2xl border border-slate-100 flex flex-col items-center text-center gap-3 opacity-60">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
            <Sparkles size={24} />
          </div>
          <h3 className="font-bold">Bulk Generate</h3>
          <p className="text-xs text-slate-500">Paste a list of words or a whole text to generate multiple cards.</p>
          <button className="mt-2 text-indigo-600 text-sm font-bold flex items-center gap-1">
            Coming Soon <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CardCreator;
