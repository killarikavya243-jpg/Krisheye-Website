
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Language, AdvisoryResult } from './types';
import { LANGUAGES, DICTIONARY } from './constants';
import { db } from './services/db';
import Home from './pages/Home';
import Query from './pages/Query';
import Result from './pages/Result';
import History from './pages/History';
import Chatbot from './pages/Chatbot';
import DeepResearch from './pages/DeepResearch';
import { Globe, History as HistoryIcon, Home as HomeIcon, MessageSquare, ChevronDown } from 'lucide-react';

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('en');
  const [history, setHistory] = useState<AdvisoryResult[]>([]);

  useEffect(() => {
    setHistory(db.getHistory());
    const storedLang = localStorage.getItem('krisheye_lang') as Language;
    if (storedLang && DICTIONARY[storedLang]) {
      setLanguage(storedLang);
    } else {
      setLanguage('en');
    }
  }, []);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('krisheye_lang', lang);
  };

  const addHistory = (item: AdvisoryResult) => {
    db.saveResult(item);
    setHistory(prev => [item, ...prev]);
  };

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col bg-stone-50">
        <Header language={language} onLanguageChange={handleLanguageChange} />

        {/* Main Content */}
        <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 mt-16">
          <Routes>
            <Route path="/" element={<Home language={language} />} />
            <Route path="/query" element={<Query language={language} onResult={addHistory} />} />
            <Route path="/chat" element={<Chatbot language={language} />} />
            <Route path="/deep-research" element={<DeepResearch language={language} />} />
            <Route path="/result/:id" element={<Result history={history} language={language} />} />
            <Route path="/history" element={<History history={history} language={language} />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
};

const Header: React.FC<{ language: Language; onLanguageChange: (lang: Language) => void }> = ({ language, onLanguageChange }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dict = DICTIONARY[language] || DICTIONARY['en'];
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-stone-200 z-50 px-4 md:px-6 py-3 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-4 md:gap-8">
        <div
          onClick={() => navigate('/')}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="w-8 h-8 md:w-9 md:h-9 bg-green-600 rounded-lg md:rounded-xl flex items-center justify-center text-white font-bold text-lg md:text-xl shadow-md group-hover:rotate-6 transition-transform">K</div>
          <h1 className="text-lg md:text-xl font-black text-green-800 tracking-tighter">Krisheye</h1>
        </div>

        {/* Top Desktop Navigation - Localized */}
        <nav className="hidden md:flex items-center gap-1">
          <HeaderLink to="/" label={dict.navHome} active={isActive('/')} />
          <HeaderLink to="/chat" label={dict.navChatbot} active={isActive('/chat')} />
          <HeaderLink to="/deep-research" label={dict.navDeepResearch} active={isActive('/deep-research')} />
          <HeaderLink to="/history" label={dict.navHistory} active={isActive('/history')} />
        </nav>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        {/* Mobile Navigation Mini-Icons */}
        <div className="flex md:hidden items-center gap-1 mr-1">
          <button onClick={() => navigate('/')} className={`p-2 rounded-lg ${isActive('/') ? 'text-green-600 bg-green-50' : 'text-stone-400'}`}><HomeIcon size={18} /></button>
          <button onClick={() => navigate('/chat')} className={`p-2 rounded-lg ${isActive('/chat') ? 'text-green-600 bg-green-50' : 'text-stone-400'}`}><MessageSquare size={18} /></button>
          <button onClick={() => navigate('/history')} className={`p-2 rounded-lg ${isActive('/history') ? 'text-green-600 bg-green-50' : 'text-stone-400'}`}><HistoryIcon size={18} /></button>
        </div>

        {/* Responsive Language Selector */}
        <div className="relative">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex items-center gap-1.5 bg-stone-100 hover:bg-stone-200 px-3 py-1.5 md:px-4 md:py-2 rounded-full text-[10px] md:text-xs font-black transition-all border border-stone-200 shadow-sm active:scale-95"
          >
            <Globe className="w-3.5 h-3.5 md:w-4 md:h-4 text-green-600" />
            <span className="max-w-[60px] md:max-w-none truncate">{LANGUAGES.find(l => l.code === language)?.name}</span>
            <ChevronDown size={14} className={`text-stone-400 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isMenuOpen && (
            <>
              {/* Backdrop for closing */}
              <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)}></div>

              <div className="absolute right-0 top-full mt-2 w-48 md:w-56 bg-white shadow-2xl rounded-2xl border border-stone-200 overflow-hidden z-20 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                <div className="p-2 border-b border-stone-100 bg-stone-50">
                  <span className="text-[10px] font-black uppercase tracking-widest text-stone-400 px-3">Select Language</span>
                </div>
                <div className="max-h-[60vh] overflow-y-auto py-1">
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        onLanguageChange(lang.code);
                        setIsMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 text-sm flex items-center justify-between transition-colors ${language === lang.code ? 'text-green-600 font-bold bg-green-50' : 'text-stone-700 hover:bg-stone-50'}`}
                    >
                      <span>{lang.name}</span>
                      {language === lang.code && <div className="w-1.5 h-1.5 bg-green-600 rounded-full"></div>}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

const HeaderLink: React.FC<{ to: string; label: string; active: boolean }> = ({ to, label, active }) => {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(to)}
      className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${active
          ? 'text-green-700 bg-green-50'
          : 'text-stone-500 hover:text-stone-900 hover:bg-stone-50'
        }`}
    >
      {label}
    </button>
  );
};

export default App;
