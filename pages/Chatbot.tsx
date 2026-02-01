
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Language, ChatMessage } from '../types';
import { DICTIONARY, LANGUAGES } from '../constants';
import { chatWithResearch, generateSpeech, stopSpeech } from '../services/gemini';
import { 
  Send, 
  Plus, 
  Mic, 
  Globe, 
  X, 
  Image as ImageIcon, 
  Loader2, 
  ExternalLink,
  User,
  Bot,
  Zap,
  Volume2,
  VolumeX
} from 'lucide-react';

interface ChatbotProps {
  language: Language;
}

const Chatbot: React.FC<ChatbotProps> = ({ language }) => {
  const navigate = useNavigate();
  const dict = DICTIONARY[language];
  const langConfig = LANGUAGES.find(l => l.code === language);
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [useResearch, setUseResearch] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speakingMsgIdx, setSpeakingMsgIdx] = useState<number | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // Fix: The cleanup function of useEffect must return void or a synchronous destructor.
  // By wrapping stopSpeech() in a block, the inner function returns undefined (void) instead of the Promise from stopSpeech.
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = langConfig?.locale || 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            transcript += event.results[i][0].transcript;
          }
        }
        if (transcript) setInput(prev => prev + ' ' + transcript);
      };

      recognitionRef.current.onend = () => setIsRecording(false);
      recognitionRef.current.onerror = () => setIsRecording(false);
    }
    return () => {
      stopSpeech();
    };
  }, [language]);

  const handleSend = async () => {
    if ((!input.trim() && !image) || loading) return;

    const userMsg: ChatMessage = {
      role: 'user',
      text: input,
      image: image || undefined
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setImage(null);
    setLoading(true);

    try {
      const response = await chatWithResearch(language, [...messages, userMsg], useResearch);
      setMessages(prev => [...prev, response]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: "Error encountered. Please try again." 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) return;
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleSpeak = async (text: string, idx: number) => {
    if (speakingMsgIdx === idx) {
      await stopSpeech();
      setSpeakingMsgIdx(null);
      return;
    }

    setSpeakingMsgIdx(idx);
    await generateSpeech(text, language, () => setSpeakingMsgIdx(null));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden border border-stone-200">
      {/* Header */}
      <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-100">
            <Bot size={24} />
          </div>
          <div>
            <h2 className="font-bold text-stone-900">{dict.chatbotTitle}</h2>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Expert Assistant</span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => navigate('/deep-research')}
          className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-black uppercase tracking-tight transition-all border border-blue-100"
        >
          <Zap size={14} />
          {dict.navDeepResearch}
        </button>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth bg-slate-50/30"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
            <div className="p-6 bg-white border border-stone-100 rounded-full shadow-inner">
              <Bot size={48} className="text-stone-300" />
            </div>
            <div>
              <p className="text-stone-500 font-medium">Hello! I'm your AI Advisor.</p>
              <p className="text-stone-400 text-sm">Tap the mic to speak in your native language.</p>
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
            <div className={`max-w-[85%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-stone-200' : 'bg-green-100 text-green-600 shadow-sm border border-green-200'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`space-y-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`group relative p-4 rounded-2xl shadow-sm border ${msg.role === 'user' ? 'bg-stone-900 text-white border-stone-800' : 'bg-white border-stone-200 text-stone-800'}`}>
                  {msg.role === 'model' && (
                    <button 
                      onClick={() => handleSpeak(msg.text, idx)}
                      className={`absolute -right-10 top-2 p-2 rounded-lg transition-all shadow-sm ${speakingMsgIdx === idx ? 'bg-red-500 text-white opacity-100' : 'bg-white border border-stone-100 text-stone-400 hover:text-green-600 opacity-0 group-hover:opacity-100'}`}
                    >
                      {speakingMsgIdx === idx ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    </button>
                  )}
                  {msg.image && (
                    <img src={msg.image} className="max-w-xs w-full rounded-xl mb-3 shadow-md border border-white/20" alt="Upload" />
                  )}
                  <div className="prose prose-sm prose-stone leading-relaxed whitespace-pre-wrap">
                    {msg.text}
                  </div>
                </div>
                
                {msg.sources && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {msg.sources.map((s, i) => (
                      <a 
                        key={i} 
                        href={s.uri} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center gap-1.5 bg-white text-blue-600 px-2 py-1 rounded-md text-[10px] font-bold border border-blue-100 shadow-sm"
                      >
                        <ExternalLink size={10} /> {s.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start animate-pulse">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center text-green-300">
                <Bot size={16} />
              </div>
              <div className="bg-white border border-stone-200 p-4 rounded-2xl flex items-center gap-2 shadow-sm">
                <Loader2 size={16} className="animate-spin text-green-600" />
                <span className="text-sm text-stone-400 font-medium tracking-tight">{dict.analyzing}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-stone-100">
        <div className="flex flex-col gap-3">
          {image && (
            <div className="relative inline-block ml-10">
              <img src={image} className="h-12 w-12 object-cover rounded-xl border-2 border-green-500 shadow-md" alt="Preview" />
              <button 
                onClick={() => setImage(null)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
              >
                <X size={10} />
              </button>
            </div>
          )}

          <div className="flex items-end gap-2 bg-stone-50 border border-stone-200 rounded-3xl p-2 pr-3 focus-within:ring-4 focus-within:ring-green-500/10 focus-within:border-green-500 transition-all shadow-inner relative">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-stone-400 hover:text-green-600 transition-colors rounded-full hover:bg-white active:scale-95"
            >
              <Plus size={22} />
            </button>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              className="hidden" 
              accept="image/*" 
            />

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={dict.chatbotPlaceholder}
              className="flex-1 bg-transparent border-none outline-none py-3 px-1 text-stone-800 placeholder:text-stone-400 resize-none max-h-32 text-sm leading-relaxed"
              rows={1}
            />

            <div className="flex items-center gap-1 self-center">
              <button 
                onClick={toggleRecording}
                className={`p-3 rounded-full transition-all active:scale-90 ${isRecording ? 'bg-red-500 text-white animate-pulse shadow-lg' : 'text-stone-400 hover:text-green-600 hover:bg-white'}`}
              >
                <Mic size={20} />
              </button>
              <button 
                onClick={handleSend}
                disabled={loading || (!input.trim() && !image)}
                className="bg-green-600 text-white p-3 rounded-2xl hover:bg-green-700 disabled:opacity-50 shadow-lg shadow-green-100 transition-all active:scale-95"
              >
                <Send size={20} />
              </button>
            </div>
            
            {isRecording && (
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-red-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-2">
                 <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span>
                 {dict.recording}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
