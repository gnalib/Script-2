import React, { useEffect, useState } from 'react';
import { Loader2, FileText, Calendar, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { VideoScript } from '../types';

interface HistoryViewProps {
  theme: 'dark' | 'light';
}

export default function HistoryView({ theme }: HistoryViewProps) {
  const [scripts, setScripts] = useState<VideoScript[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const isDark = theme === 'dark';

  const loadScripts = async () => {
    setLoading(true);
    setError('');
    try {
      const existingScriptsStr = localStorage.getItem('scripts');
      if (!existingScriptsStr) {
        setScripts([]);
        return;
      }
      const parsed = JSON.parse(existingScriptsStr);
      if (!Array.isArray(parsed)) {
        localStorage.removeItem('scripts');
        setScripts([]);
        return;
      }
      setScripts(parsed);
    } catch (err: any) {
      console.error('Invalid scripts JSON in localStorage:', err);
      localStorage.removeItem('scripts');
      setScripts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScripts();
  }, []);

  const handleDelete = (id: string) => {
    try {
      const updatedScripts = scripts.filter(s => s.id !== id);
      localStorage.setItem('scripts', JSON.stringify(updatedScripts));
      setScripts(updatedScripts);
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la suppression du script.");
    }
  };

  const handleCopy = (script: VideoScript) => {
    navigator.clipboard.writeText(script.content);
    setCopiedId(script.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className={`text-3xl font-bold tracking-tight font-display ${isDark ? 'text-white' : 'text-slate-900'}`}>Historique des Scripts</h2>
          <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-500">Retrouvez vos précédentes générations.</p>
        </div>
      </div>

      {error ? (
        <div className="bg-red-400/10 p-4 rounded-lg flex items-center justify-between border border-red-500/20">
          <p className="text-red-400">{error}</p>
          <button onClick={loadScripts} className="text-sm bg-red-500/20 px-3 py-1.5 rounded text-red-300 hover:bg-red-500/30 transition">Réessayer</button>
        </div>
      ) : scripts.length === 0 ? (
        <div className={`text-center py-20 border rounded-2xl border-dashed ${isDark ? 'border-slate-800 bg-slate-950 text-slate-500' : 'border-slate-300 bg-slate-50 text-slate-500'}`}>
          <FileText className={`w-12 h-12 mx-auto mb-4 opacity-50`} />
          <h3 className={`text-lg font-bold font-display`}>Aucun script</h3>
          <p className={`mt-1 text-sm max-w-sm mx-auto`}>Vous n'avez pas encore généré de script vidéo. Créez-en un depuis l'onglet "Nouveau Script".</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {scripts.map((script, index) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              key={script.id}
              className={`p-5 rounded-2xl border flex flex-col justify-between group transition ${isDark ? 'bg-slate-950 border-slate-800 hover:border-blue-500/30 text-white' : 'bg-white border-slate-200 hover:border-blue-400 shadow-sm'}`}
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <h3 className={`font-bold text-lg line-clamp-1 font-display`}>{script.title}</h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded-md whitespace-nowrap ml-2">
                    {script.platform}
                  </span>
                </div>
                <p className={`text-sm leading-relaxed line-clamp-2 mb-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {script.topic}
                </p>
              </div>
              
              <div className={`flex items-center justify-between mt-4 pt-4 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                <div className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(script.created_at).toLocaleDateString('fr-FR', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  })}
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => handleDelete(script.id)}
                    className={`p-1.5 rounded-lg transition opacity-100 md:opacity-0 md:group-hover:opacity-100 ${isDark ? 'text-slate-500 hover:text-red-400 hover:bg-red-500/10' : 'text-slate-400 hover:text-red-500 hover:bg-red-50'}`}
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleCopy(script)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                      copiedId === script.id
                        ? 'bg-green-500/10 border border-green-500/20 text-green-500'
                        : isDark
                          ? 'bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300'
                          : 'bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {copiedId === script.id ? 'Copié !' : 'Copier'}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
