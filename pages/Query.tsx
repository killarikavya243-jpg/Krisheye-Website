
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Language, AdvisoryResult } from '../types';
import { DICTIONARY, LANGUAGES } from '../constants';
import { analyzeCrop } from '../services/gemini';
import { Camera, Upload, Mic, X, Send, Loader2, Image as ImageIcon, CheckCircle2 } from 'lucide-react';

interface QueryProps {
  language: Language;
  onResult: (result: AdvisoryResult) => void;
}

const Query: React.FC<QueryProps> = ({ language, onResult }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dict = DICTIONARY[language];
  const langConfig = LANGUAGES.find(l => l.code === language);
  
  const [image, setImage] = useState<string | null>(null);
  const [text, setText] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (location.state?.type === 'image' && !image) {
      fileInputRef.current?.click();
    }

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
        if (transcript) setText(prev => prev + ' ' + transcript);
      };

      recognitionRef.current.onend = () => setIsRecording(false);
      recognitionRef.current.onerror = () => setIsRecording(false);
    }
  }, [location.state, image, language]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleSubmit = async () => {
    if (!image && !text.trim()) return;

    setLoading(true);
    try {
      const result = await analyzeCrop(language, image || undefined, text || undefined);
      onResult(result);
      navigate(`/result/${result.id}`);
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-stone-900 tracking-tight">{dict.diagnosisCenter}</h2>
        <button onClick={() => navigate('/')} className="p-2 hover:bg-stone-100 rounded-full text-stone-400 hover:text-stone-900 transition-colors">
          <X size={24} />
        </button>
      </div>

      <div className="space-y-4">
        {image ? (
          <div className="relative rounded-3xl overflow-hidden shadow-2xl aspect-square bg-stone-100 group border-4 border-white">
            <img src={image} alt="Preview" className="w-full h-full object-cover" />
            <button 
              onClick={() => setImage(null)}
              className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors shadow-lg backdrop-blur-sm"
            >
              <X size={20} />
            </button>
            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-4 py-2 rounded-full text-xs font-bold text-green-700 flex items-center gap-2 shadow-lg border border-green-100">
              <CheckCircle2 size={16} /> {dict.imageLocked}
            </div>
          </div>
        ) : (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-4 border-dashed border-stone-200 rounded-[2.5rem] p-16 text-center hover:border-green-300 hover:bg-green-50/50 transition-all cursor-pointer group bg-white"
          >
            <div className="w-20 h-20 bg-stone-50 group-hover:bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 transition-colors shadow-sm border border-stone-100">
              <Upload className="w-10 h-10 text-stone-300 group-hover:text-green-600 transition-colors" />
            </div>
            <p className="text-stone-900 font-black text-xl mb-2">{dict.uploadBtn}</p>
            <p className="text-stone-400 font-medium">{dict.uploadPlaceholder}</p>
          </div>
        )}
        <input 
          type="file" 
          accept="image/*" 
          capture="environment" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
        />
      </div>

      <div className="relative group">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={dict.describePlaceholder}
          className="w-full bg-white border border-stone-200 rounded-[2rem] p-8 pr-28 shadow-xl shadow-stone-100 focus:ring-4 focus:ring-green-500/10 focus:border-green-500 outline-none transition-all resize-none min-h-[160px] font-medium text-stone-800 placeholder:text-stone-300"
        />
        <div className="absolute right-6 bottom-6 flex gap-3">
          <button
            onClick={toggleRecording}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-lg ${isRecording ? 'bg-red-500 text-white animate-pulse scale-110 shadow-red-200' : 'bg-stone-50 text-stone-400 hover:text-green-600 hover:bg-white border border-stone-100'}`}
          >
            <Mic className={`w-7 h-7`} />
          </button>
        </div>
        {isRecording && (
          <div className="absolute top-4 right-8 flex items-center gap-2">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">{dict.recording}</span>
          </div>
        )}
      </div>

      <button
        disabled={loading || (!image && !text.trim())}
        onClick={handleSubmit}
        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-stone-100 disabled:text-stone-300 text-white font-black py-6 rounded-[2rem] shadow-2xl shadow-green-200 transition-all flex items-center justify-center gap-4 text-xl active:scale-[0.98]"
      >
        {loading ? (
          <>
            <Loader2 className="w-8 h-8 animate-spin" />
            {dict.analyzing}
          </>
        ) : (
          <>
            <Send className="w-6 h-6" />
            {dict.submit}
          </>
        )}
      </button>
    </div>
  );
};

export default Query;
