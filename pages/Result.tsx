
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Language, AdvisoryResult } from '../types';
import { DICTIONARY } from '../constants';
import { generateSpeech, stopSpeech, translateResult } from '../services/gemini';
import { db } from '../services/db';
import { 
  ArrowLeft, 
  AlertTriangle, 
  CheckCircle2, 
  Droplets, 
  ShieldCheck, 
  Info,
  ChevronRight,
  Stethoscope,
  Calendar,
  Volume2,
  VolumeX,
  Loader2,
  RefreshCw
} from 'lucide-react';

interface ResultProps {
  history: AdvisoryResult[];
  language: Language;
}

const Result: React.FC<ResultProps> = ({ history, language }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dict = DICTIONARY[language];
  
  const [currentResult, setCurrentResult] = useState<AdvisoryResult | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    const found = history.find(r => r.id === id);
    if (found) setCurrentResult(found);
  }, [id, history]);

  // Automatic Translation Logic
  useEffect(() => {
    if (currentResult && currentResult.language !== language && !isTranslating) {
      const performTranslation = async () => {
        setIsTranslating(true);
        try {
          const translated = await translateResult(currentResult, language);
          setCurrentResult(translated);
          // Update global DB so it stays translated in history
          db.saveResult(translated);
        } catch (error) {
          console.error("Translation failed:", error);
        } finally {
          setIsTranslating(false);
        }
      };
      performTranslation();
    }
  }, [language, currentResult, isTranslating]);

  if (!currentResult) return (
    <div className="p-20 text-center flex flex-col items-center gap-4">
      <Loader2 className="w-10 h-10 animate-spin text-green-600" />
      <p className="font-bold text-stone-400">Loading Result...</p>
    </div>
  );

  const isLowConfidence = currentResult.confidence < 0.6;

  const handleVoiceAssistant = async () => {
    if (isSpeaking) {
      await stopSpeech();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    const intro = language === 'te' ? 'పంట రోగ నిర్ధారణ నివేదిక.' : 
                  language === 'ta' ? 'பயிர் நோய் கண்டறிதல் அறிக்கை.' :
                  language === 'hi' ? 'फसल निदान रिपोर्ट।' :
                  language === 'kn' ? 'ಬೆಳೆ ರೋಗ ಪತ್ತೆ ವರದಿ.' :
                  'Crop Diagnosis Report.';

    const speechText = `
      ${intro} 
      ${dict.detectedProblem}: ${currentResult.problem}.
      ${dict.whyHappened}: ${currentResult.reason}.
      ${dict.whatToDo}: ${currentResult.steps.join(', ')}.
      ${dict.pesticidesToUse}: ${currentResult.pesticides.join(', ')}.
      ${dict.preventionMeasures}: ${currentResult.prevention.join(', ')}.
    `;
    await generateSpeech(speechText, language, () => setIsSpeaking(false));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24 relative">
      {/* Translation Overlay */}
      {isTranslating && (
        <div className="fixed inset-0 bg-stone-50/60 backdrop-blur-[2px] z-[110] flex items-center justify-center">
          <div className="bg-white p-8 rounded-[2rem] shadow-2xl border border-stone-200 flex flex-col items-center gap-4 animate-in zoom-in-95">
             <RefreshCw className="w-10 h-10 text-green-600 animate-spin" />
             <p className="font-black text-stone-800 uppercase tracking-widest text-sm">
               {language === 'en' ? 'Translating Solution...' : 'పరిష్కారాన్ని అనువదిస్తోంది...'}
             </p>
          </div>
        </div>
      )}

      {/* Floating Assistant Button */}
      <button 
        onClick={handleVoiceAssistant}
        className={`fixed bottom-10 right-10 z-[100] p-6 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center gap-3 group border-4 border-white ${isSpeaking ? 'bg-red-500 text-white' : 'bg-green-600 text-white shadow-green-200'}`}
      >
        {isSpeaking ? (
          <VolumeX size={28} />
        ) : (
          <Volume2 size={28} className="group-hover:animate-bounce" />
        )}
        <span className="font-black uppercase tracking-widest text-sm pr-2">
          {isSpeaking ? dict.stopVoice : dict.voiceAssistant}
        </span>
      </button>

      <div className="flex items-center justify-between bg-white p-6 rounded-[2rem] border border-stone-100 shadow-sm">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="bg-stone-50 p-3 rounded-2xl text-stone-400 hover:text-stone-900 transition-colors border border-stone-100"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-black text-stone-900 leading-tight">{dict.expertAdvisory}</h2>
            <p className="text-sm text-stone-400 font-bold flex items-center gap-1.5">
              <Calendar size={14} /> {new Date(currentResult.timestamp).toLocaleDateString(language)}
            </p>
          </div>
        </div>
        <div className="hidden md:block">
           <div className="bg-green-50 px-4 py-2 rounded-xl text-green-700 font-black text-xs uppercase tracking-widest border border-green-100">
             {dict.verifiedDiagnosis}
           </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {currentResult.imageUrl && (
          <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white aspect-square md:aspect-auto">
            <img src={currentResult.imageUrl} alt="Crop" className="w-full h-full object-cover" />
          </div>
        )}
        
        <div className={`p-8 rounded-[2.5rem] flex flex-col justify-center gap-6 shadow-xl border-2 ${isLowConfidence ? 'bg-amber-50 border-amber-100' : 'bg-green-50 border-green-100'}`}>
          <div className="flex items-center gap-4">
            <div className={`p-4 rounded-2xl shadow-sm ${isLowConfidence ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'}`}>
              <Stethoscope size={32} />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-stone-400 mb-1">{dict.detectedProblem}</p>
              <h3 className={`text-3xl font-black leading-tight ${isLowConfidence ? 'text-amber-800' : 'text-green-800'}`}>{currentResult.problem}</h3>
            </div>
          </div>

          <div className="space-y-3 mt-4">
             <div className="flex items-center justify-between text-sm">
                <span className="text-stone-500 font-bold uppercase tracking-tight">{dict.confidenceIndicator}</span>
                <span className={`font-black ${isLowConfidence ? 'text-amber-600' : 'text-green-600'}`}>
                  {Math.round(currentResult.confidence * 100)}%
                </span>
             </div>
             <div className="w-full h-3 bg-stone-200 rounded-full overflow-hidden shadow-inner">
                <div 
                  className={`h-full transition-all duration-1000 ${isLowConfidence ? 'bg-amber-500' : 'bg-green-500'}`} 
                  style={{ width: `${currentResult.confidence * 100}%` }}
                />
             </div>
          </div>

          {isLowConfidence && (
            <div className="flex gap-3 text-xs font-bold text-amber-700 bg-white/50 p-4 rounded-2xl border border-amber-200 backdrop-blur-sm">
              <AlertTriangle className="shrink-0" size={18} />
              <p>{dict.lowConfidenceWarning}</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-8">
        <section className="bg-white border border-stone-100 shadow-xl rounded-[2rem] p-8 md:p-10 space-y-6">
          <div className="flex items-center gap-4 text-blue-600">
            <div className="p-3 bg-blue-50 rounded-xl"><Info size={28} /></div>
            <h4 className="text-xl font-black text-stone-900 tracking-tight">{dict.whyHappened}</h4>
          </div>
          <p className="text-stone-600 leading-relaxed text-lg font-medium">{currentResult.reason}</p>
        </section>

        <section className="bg-white border border-stone-100 shadow-xl rounded-[2rem] p-8 md:p-10 space-y-8">
          <div className="flex items-center gap-4 text-green-600">
            <div className="p-3 bg-green-50 rounded-xl"><CheckCircle2 size={28} /></div>
            <h4 className="text-xl font-black text-stone-900 tracking-tight">{dict.whatToDo}</h4>
          </div>
          <div className="space-y-6">
            {currentResult.steps.map((step, idx) => (
              <div key={idx} className="flex gap-6 group">
                <div className="w-10 h-10 rounded-2xl bg-stone-50 flex items-center justify-center shrink-0 font-black text-stone-400 border border-stone-100 group-hover:bg-green-600 group-hover:text-white transition-all shadow-sm">
                  {idx + 1}
                </div>
                <p className="text-stone-800 font-bold text-lg pt-1 group-hover:text-green-700 transition-colors">{step}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="grid md:grid-cols-2 gap-8">
          <section className="bg-amber-50/50 border border-amber-100 rounded-[2rem] p-8 space-y-6 shadow-lg">
            <div className="flex items-center gap-4 text-amber-600">
              <div className="p-3 bg-white rounded-xl shadow-sm"><Droplets size={24} /></div>
              <h4 className="text-lg font-black text-stone-900 tracking-tight">{dict.pesticidesToUse}</h4>
            </div>
            <ul className="space-y-3">
              {currentResult.pesticides.map((p, idx) => (
                <li key={idx} className="flex items-center gap-3 text-stone-700 font-bold">
                  <div className="w-2 h-2 bg-amber-400 rounded-full" /> {p}
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-emerald-50/50 border border-emerald-100 rounded-[2rem] p-8 space-y-6 shadow-lg">
            <div className="flex items-center gap-4 text-emerald-600">
              <div className="p-3 bg-white rounded-xl shadow-sm"><ShieldCheck size={24} /></div>
              <h4 className="text-lg font-black text-stone-900 tracking-tight">{dict.preventionMeasures}</h4>
            </div>
            <ul className="space-y-3">
              {currentResult.prevention.map((p, idx) => (
                <li key={idx} className="flex items-center gap-3 text-stone-700 font-bold">
                  <ChevronRight size={18} className="text-emerald-500" /> {p}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      
      <div className="flex justify-center pt-10">
        <button 
          onClick={() => navigate('/')}
          className="bg-stone-900 text-white px-10 py-4 rounded-full font-black text-sm uppercase tracking-widest hover:bg-stone-800 transition-all shadow-xl active:scale-95"
        >
          {dict.finishBtn}
        </button>
      </div>
    </div>
  );
};

export default Result;
