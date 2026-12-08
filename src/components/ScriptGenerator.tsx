import React, { useState } from 'react';
import { Loader2, Copy, Send, CheckCircle2, FileText, Download, Moon, Sun, Clapperboard } from 'lucide-react';
import { motion } from 'motion/react';
import Markdown from 'react-markdown';
import type { VideoScript } from '../types';

interface ScriptGeneratorProps {
  theme: 'dark' | 'light';
  setTheme: (t: 'dark' | 'light') => void;
}

export default function ScriptGenerator({ theme, setTheme }: ScriptGeneratorProps) {
  const [topic, setTopic] = useState('');
  const [language, setLanguage] = useState('Français');
  const [duration, setDuration] = useState('1 minute');
  const [style, setStyle] = useState('Éducatif et captivant');
  const [targetAudience, setTargetAudience] = useState('Grand public');
  const [platform, setPlatform] = useState('YouTube');
  
  const [loading, setLoading] = useState(false);
  const [generatedScript, setGeneratedScript] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setGeneratedScript('');
    setError('');
    
    try {
      const response = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, language, duration, style, targetAudience, platform })
      });

      const rawText = await response.text();
      let data: { script?: string; error?: string } | null = null;

      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          throw new Error(
            response.ok
              ? 'Réponse serveur invalide (format JSON attendu).'
              : `Erreur serveur (${response.status}). Veuillez réessayer.`
          );
        }
      }

      if (!response.ok) {
        throw new Error(data?.error || `Échec de la génération (code ${response.status}).`);
      }

      if (!data || typeof data.script !== 'string' || !data.script.trim()) {
        throw new Error('Le serveur a retourné une réponse vide.');
      }
      
      setGeneratedScript(data.script);
      
      const newScript: VideoScript = {
        id: new Date().getTime().toString(),
        title: `Script ${platform} - ${topic.substring(0, 30)}`,
        content: data.script,
        platform,
        topic,
        created_at: new Date().toISOString()
      };
      
      let existingScripts: VideoScript[] = [];
      try {
        const existingScriptsStr = localStorage.getItem('scripts');
        const parsed = existingScriptsStr ? JSON.parse(existingScriptsStr) : [];
        if (Array.isArray(parsed)) {
          existingScripts = parsed;
        }
      } catch {
        existingScripts = [];
      }
      localStorage.setItem('scripts', JSON.stringify([newScript, ...existingScripts]));
      
    } catch (err: any) {
      setError(err?.message || 'Erreur inconnue lors de la génération.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const handleDownload = () => {
    const blob = new Blob([generatedScript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Script_${platform}_${new Date().getTime()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Générateur IA</h2>
          <p className={`mt-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Créez des scripts percutants pour vos vidéos.</p>
        </div>
        <button 
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className={`p-2 rounded-full ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-200 hover:bg-slate-300'} transition-colors`}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-blue-500" />}
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={`lg:col-span-4 p-6 rounded-2xl border ${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}
        >
          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-slate-500">Plateforme</label>
              <select 
                value={platform} 
                onChange={(e) => setPlatform(e.target.value)}
                className={`w-full rounded-lg px-4 py-2.5 outline-none transition-all text-sm ${theme === 'dark' ? 'bg-slate-900 border border-slate-700 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500' : 'bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-400'}`}
              >
                <option>YouTube</option>
                <option>TikTok</option>
                <option>Instagram Reels</option>
                <option>Publicité</option>
                <option>Podcast</option>
                <option>Motivation</option>
                <option>Storytelling</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-slate-500">Sujet principal</label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className={`w-full h-24 rounded-lg px-4 py-3 outline-none transition-all resize-none text-sm ${theme === 'dark' ? 'bg-slate-900 border border-slate-700 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 placeholder-slate-600' : 'bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-400 placeholder-slate-400'}`}
                placeholder="Ex: Les 5 secrets pour scaler son entreprise SaaS..."
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-slate-500">Durée cible</label>
                <select 
                  value={duration} 
                  onChange={(e) => setDuration(e.target.value)}
                  className={`w-full rounded-lg px-4 py-2.5 outline-none transition-all text-sm ${theme === 'dark' ? 'bg-slate-900 border border-slate-700 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500' : 'bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-400'}`}
                >
                  <option>Moins de 30s</option>
                  <option>1 minute</option>
                  <option>3 - 5 minutes</option>
                  <option>10 minutes</option>
                  <option>Format long (15m+)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-slate-500">Langue</label>
                <select 
                  value={language} 
                  onChange={(e) => setLanguage(e.target.value)}
                  className={`w-full rounded-lg px-4 py-2.5 outline-none transition-all text-sm ${theme === 'dark' ? 'bg-slate-900 border border-slate-700 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500' : 'bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-400'}`}
                >
                  <option>Français</option>
                  <option>Anglais</option>
                  <option>Espagnol</option>
                  <option>Arabe</option>
                  <option>Hausa</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-slate-500">Style de contenu</label>
                <select 
                  value={style} 
                  onChange={(e) => setStyle(e.target.value)}
                  className={`w-full rounded-lg px-4 py-2.5 outline-none transition-all text-sm ${theme === 'dark' ? 'bg-slate-900 border border-slate-700 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500' : 'bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-400'}`}
                >
                  <option>Éducatif et captivant</option>
                  <option>Dynamique / Rapide</option>
                  <option>Émotionnel / Storytelling</option>
                  <option>Analytique / Sérieux</option>
                  <option>Humoristique</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-slate-500">Public cible</label>
                <input
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className={`w-full rounded-lg px-4 py-2.5 outline-none transition-all text-sm ${theme === 'dark' ? 'bg-slate-900 border border-slate-700 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500' : 'bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-blue-400'}`}
                  placeholder="Ex: Entrepreneures"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                Erreur lors de la génération : {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !topic}
              className="w-full mt-auto bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 disabled:opacity-60 disabled:hover:bg-blue-600 disabled:shadow-none"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Génération en cours...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Générer le Script
                </>
              )}
            </button>
          </form>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className={`lg:col-span-8 flex flex-col rounded-2xl border ${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200 shadow-sm'} overflow-hidden min-h-[500px]`}
        >
          {/* Output Header */}
          <div className={`p-4 border-b flex justify-between items-center ${theme === 'dark' ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-slate-50'}`}>
            <div className="flex items-center gap-2 font-medium">
              <FileText className="w-5 h-5 text-blue-500" />
              <span>Résultat</span>
            </div>
            {generatedScript && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownload}
                  className={`p-2 rounded-md transition-colors ${theme === 'dark' ? 'hover:bg-slate-800 text-slate-400 hover:text-white' : 'hover:bg-slate-200 text-slate-500 hover:text-slate-900'}`}
                  title="Télécharger en TXT"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={handleCopy}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    copied 
                      ? 'bg-green-500/10 border border-green-500/20 text-green-500' 
                      : 'bg-blue-600 text-white hover:bg-blue-500'
                  }`}
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copié !' : 'Copier'}
                </button>
              </div>
            )}
          </div>

          {/* Output Body */}
          <div className="p-6 flex-1 overflow-y-auto">
            {generatedScript ? (
              <div className="prose prose-blue max-w-none dark:prose-invert">
                <Markdown>{generatedScript}</Markdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-slate-100'}`}>
                  <Clapperboard className={`w-8 h-8 ${theme === 'dark' ? 'text-slate-700' : 'text-slate-300'}`} />
                </div>
                <p className={`max-w-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                  Remplissez le formulaire à gauche pour générer un script professionnel optimisé.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
