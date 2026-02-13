
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Flashcard } from '../types';
import { decodeBase64, decodeAudioData } from '../services/geminiService';
import { Play, Pause, SkipForward, SkipBack, Volume2, RotateCcw, AlertCircle } from 'lucide-react';

interface PlayerProps {
  playlist: Flashcard[];
  onFinish: () => void;
}

const Player: React.FC<PlayerProps> = ({ playlist, onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const currentCard = playlist[currentIndex];

  const playAudio = async (base64: string) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      const audioData = decodeBase64(base64);
      const buffer = await decodeAudioData(audioData, ctx);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
      return buffer.duration;
    } catch (e) {
      console.error("Audio play error", e);
      return 1;
    }
  };

  const handleNext = useCallback(() => {
    setIsFlipped(false);
    setProgress(0);
    if (currentIndex < playlist.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsPlaying(false);
      onFinish();
    }
  }, [currentIndex, playlist.length, onFinish]);

  const handleBack = () => {
    setIsFlipped(false);
    setProgress(0);
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    let startTime = Date.now();
    const duration = 6000; // 6 seconds per card

    const step = async () => {
      const elapsed = Date.now() - startTime;
      const newProgress = (elapsed / duration) * 100;

      if (newProgress >= 100) {
        handleNext();
      } else {
        setProgress(newProgress);
        // Logic to flip at 50%
        if (newProgress >= 50 && !isFlipped) {
          setIsFlipped(true);
        }
      }
    };

    timerRef.current = window.setInterval(step, 100);

    // Play audio at start of card
    if (currentCard?.audioBase64) {
      playAudio(currentCard.audioBase64);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentIndex, currentCard, handleNext, isFlipped]);

  if (playlist.length === 0) {
    return (
      <div className="max-w-xl mx-auto mt-20 text-center space-y-4 px-6">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-2xl font-bold">No cards in playlist</h2>
        <p className="text-slate-500">Go to your library and mark some cards to start studying.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col justify-center gap-8 p-4 md:p-8">
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm font-semibold text-slate-500">
          Card {currentIndex + 1} of {playlist.length}
        </div>
        <div className="flex gap-2">
          <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
            <RotateCcw size={20} />
          </button>
          <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
            <Volume2 size={20} />
          </button>
        </div>
      </div>

      <div className="relative w-full aspect-[4/3] max-h-[500px] perspective-1000">
        <div 
          className={`w-full h-full relative transition-transform duration-700 preserve-3d cursor-pointer ${isFlipped ? 'rotate-y-180' : ''}`}
          onClick={() => setIsFlipped(!isFlipped)}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Front Side */}
          <div 
            className="absolute inset-0 backface-hidden glass rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center shadow-xl border-2 border-white"
            style={{ backfaceVisibility: 'hidden' }}
          >
            {currentCard.imageUrl && (
              <img 
                src={currentCard.imageUrl} 
                alt={currentCard.word} 
                className="w-40 h-40 object-cover rounded-2xl mb-6 shadow-md border-4 border-white"
              />
            )}
            <h2 className="text-5xl font-black text-indigo-600 mb-2">{currentCard.word}</h2>
            <p className="text-xl text-slate-400">English Word</p>
          </div>

          {/* Back Side */}
          <div 
            className="absolute inset-0 backface-hidden glass rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center shadow-xl border-2 border-indigo-100 rotate-y-180"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-1 block">Meaning</span>
                <h2 className="text-4xl font-bold text-slate-900">{currentCard.translation}</h2>
              </div>
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 max-w-md">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-2 block">Example</span>
                <p className="text-lg italic font-medium text-slate-800">"{currentCard.sentence}"</p>
                <div className="h-px bg-slate-200 my-3 w-1/2 mx-auto"></div>
                <p className="text-sm text-slate-500">{currentCard.sentenceTranslation}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-6">
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-600 transition-all duration-100"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="flex justify-center items-center gap-8">
          <button 
            onClick={handleBack}
            className="p-4 rounded-full hover:bg-slate-200 text-slate-600 transition-colors"
          >
            <SkipBack size={32} />
          </button>
          
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-20 h-20 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-200 hover:scale-105 active:scale-95 transition-all"
          >
            {isPlaying ? <Pause size={40} fill="currentColor" /> : <Play size={40} className="ml-1" fill="currentColor" />}
          </button>

          <button 
            onClick={handleNext}
            className="p-4 rounded-full hover:bg-slate-200 text-slate-600 transition-colors"
          >
            <SkipForward size={32} />
          </button>
        </div>
      </div>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};

export default Player;
