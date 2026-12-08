import React, { useState, useEffect } from 'react';
import { Clapperboard, History } from 'lucide-react';
import ScriptGenerator from './components/ScriptGenerator';
import HistoryView from './components/HistoryView';

export default function App() {
  const [currentView, setCurrentView] = useState<'generator' | 'history'>('generator');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-900 text-slate-200' : 'bg-slate-50 text-slate-900'} flex`}>
      {/* Sidebar */}
      <aside className={`w-64 flex-shrink-0 border-r ${theme === 'dark' ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-white'} hidden md:flex flex-col`}>
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Clapperboard className="w-5 h-5 text-white" />
          </div>
          <span className={`font-bold text-xl tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>ScriptAI</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-2">Menu</div>
          <button
            onClick={() => setCurrentView('generator')}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${currentView === 'generator' ? (theme === 'dark' ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' : 'bg-blue-50 text-blue-600 border border-blue-200') : (theme === 'dark' ? 'text-slate-400 hover:bg-slate-800 border border-transparent' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-transparent')}`}
          >
            <Clapperboard className="w-4 h-4" />
            <span>Nouveau Script</span>
          </button>
          
          <button
            onClick={() => setCurrentView('history')}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${currentView === 'history' ? (theme === 'dark' ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' : 'bg-blue-50 text-blue-600 border border-blue-200') : (theme === 'dark' ? 'text-slate-400 hover:bg-slate-800 border border-transparent' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-transparent')}`}
          >
            <History className="w-4 h-4" />
            <span>Historique</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-h-screen overflow-y-auto">
        {/* Mobile Header */}
        <header className={`md:hidden h-16 border-b ${theme === 'dark' ? 'border-slate-800 bg-slate-950/90' : 'border-slate-200 bg-white/90'} backdrop-blur-sm sticky top-0 z-10 flex items-center justify-between px-4`}>
          <div className="flex items-center gap-2">
            <Clapperboard className="w-6 h-6 text-blue-500" />
            <span className="text-lg font-semibold tracking-tight">ScriptAI</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentView('generator')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${currentView === 'generator' ? 'bg-blue-600 text-white' : theme === 'dark' ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Générateur
            </button>
            <button
              onClick={() => setCurrentView('history')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${currentView === 'history' ? 'bg-blue-600 text-white' : theme === 'dark' ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Historique
            </button>
          </div>
        </header>

        <div className="p-4 md:p-6 lg:p-8 max-w-6xl mx-auto">
          {currentView === 'generator' && <ScriptGenerator theme={theme} setTheme={setTheme} />}
          {currentView === 'history' && <HistoryView theme={theme} />}
        </div>
      </main>
    </div>
  );
}
