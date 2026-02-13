
import React from 'react';
import { ViewState } from '../types';
import { LayoutGrid, PlusCircle, PlayCircle } from 'lucide-react';

interface NavigationProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  playlistCount: number;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, onNavigate, playlistCount }) => {
  const navItems = [
    { id: 'dashboard', label: 'Library', icon: LayoutGrid },
    { id: 'create', label: 'Create AI', icon: PlusCircle },
    { id: 'player', label: 'Study Playlist', icon: PlayCircle, badge: playlistCount },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass border-t border-slate-200 z-50 px-4 py-2 flex justify-around items-center md:top-0 md:bottom-auto md:border-b md:border-t-0">
      <div className="flex items-center gap-2 mr-auto hidden md:flex">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">L</div>
        <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">LingoFlash AI</span>
      </div>
      <div className="flex gap-4 md:gap-8">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id as ViewState)}
              className={`flex flex-col md:flex-row items-center gap-1 md:gap-2 px-3 py-1.5 rounded-xl transition-all ${
                isActive ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Icon size={20} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] md:text-sm font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
      <div className="ml-auto hidden md:block">
        <button className="text-xs text-slate-400">Settings</button>
      </div>
    </nav>
  );
};

export default Navigation;
