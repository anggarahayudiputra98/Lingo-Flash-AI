
import React from 'react';
import { Flashcard } from '../types';
import { Star, Trash2, Volume2, PlayCircle } from 'lucide-react';

interface FlashcardItemProps {
  card: Flashcard;
  onToggleMarked: (id: string) => void;
  onDelete: (id: string) => void;
  onPlay: (card: Flashcard) => void;
}

const FlashcardItem: React.FC<FlashcardItemProps> = ({ card, onToggleMarked, onDelete, onPlay }) => {
  return (
    <div className="group relative bg-white rounded-3xl p-5 shadow-sm hover:shadow-md transition-all border border-slate-100 flex flex-col gap-4">
      <div className="flex justify-between items-start">
        <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-sm border border-slate-50">
          {card.imageUrl ? (
            <img src={card.imageUrl} alt={card.word} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300">
              <PlayCircle size={20} />
            </div>
          )}
        </div>
        <div className="flex gap-1">
          <button 
            onClick={() => onToggleMarked(card.id)}
            className={`p-2 rounded-xl transition-colors ${card.isMarked ? 'bg-amber-50 text-amber-500' : 'text-slate-300 hover:text-slate-400'}`}
          >
            <Star size={18} fill={card.isMarked ? "currentColor" : "none"} />
          </button>
          <button 
            onClick={() => onDelete(card.id)}
            className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-bold text-slate-800 leading-tight">{card.word}</h3>
        <p className="text-sm text-slate-500">{card.translation}</p>
      </div>

      <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
        <div className="flex gap-2">
          {card.audioBase64 && (
            <div className="text-indigo-400 p-1">
              <Volume2 size={16} />
            </div>
          )}
        </div>
        <button 
          onClick={() => onPlay(card)}
          className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors"
        >
          View Card
        </button>
      </div>
    </div>
  );
};

export default FlashcardItem;
