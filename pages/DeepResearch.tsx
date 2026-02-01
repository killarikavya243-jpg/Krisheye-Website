
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Language } from '../types';
import { DICTIONARY } from '../constants';
import { GoogleGenAI } from "@google/genai";
import { 
  Search, 
  Zap, 
  Globe, 
  ArrowLeft, 
  Loader2, 
  TrendingUp, 
  CloudRain, 
  BarChart4,
  ExternalLink,
  ShieldCheck,
  FileSearch
} from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface DeepResearchProps {
  language: Language;
}

const DeepResearch: React.FC<DeepResearchProps> = ({ language }) => {
  const navigate = useNavigate();
  const dict = DICTIONARY[language];
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleDeepResearch = async () => {
    if (!query.trim() || loading) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Perform an intensive deep research analysis for this agricultural query: ${query}. Focus on market prices, weather patterns, and specific technical recommendations. Respond in ${language}. Use Markdown for formatting.`,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
        ?.filter((chunk: any) => chunk.web)
        ?.map((chunk: any) => ({
          title: chunk.web.title,
          uri: chunk.web.uri
        }));

      setResult({
        text: response.text,
        sources: sources || []
      });
    } catch (err) {
      console.error("Deep research error:", err);
      alert("Deep research failed. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="bg-stone-900 text-white rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 p-12 opacity-10">
          <Globe size={200} className="animate-spin-slow" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-4">
            <button 
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-stone-400 hover:text-white transition-colors text-sm font-bold uppercase tracking-widest"
            >
              <ArrowLeft size={16} /> {dict.back}
            </button>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter leading-none">
              {dict.researchLabTitle.split(' ')[0]} <span className="text-green-400">{dict.researchLabTitle.split(' ')[1]}</span>
            </h1>
            <p className="text-stone-400 font-medium max-w-lg">
              {dict.researchLabSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-4 rounded-3xl border border-white/10 backdrop-blur-md">
              <Zap className="text-amber-400 w-8 h-8 animate-pulse" />
            </div>
            <div className="text-sm font-bold uppercase tracking-widest text-stone-500">
              {dict.proAccess} <br/> <span className="text-white">Gemini 3.0 enabled</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-xl border border-stone-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FileSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={24} />
            <input 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleDeepResearch()}
              placeholder={dict.searchPlaceholder}
              className="w-full pl-12 pr-4 py-5 bg-stone-50 border border-stone-200 rounded-2xl outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium text-stone-800"
            />
          </div>
          <button 
            onClick={handleDeepResearch}
            disabled={loading || !query.trim()}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-5 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-3 shadow-lg shadow-green-100 disabled:opacity-50"
          >
            {loading ? <Loader2 size={24} className="animate-spin" /> : <Search size={24} />}
            {dict.conductAnalysis}
          </button>
        </div>
      </div>

      {!result && !loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60">
          <AnalysisTypeCard 
            icon={<TrendingUp className="text-blue-500" />}
            title={dict.marketIntel}
            desc={dict.marketIntelDesc}
          />
          <AnalysisTypeCard 
            icon={<CloudRain className="text-amber-500" />}
            title={dict.weatherImpact}
            desc={dict.weatherImpactDesc}
          />
          <AnalysisTypeCard 
            icon={<BarChart4 className="text-green-500" />}
            title={dict.pestWarning}
            desc={dict.pestWarningDesc}
          />
        </div>
      ) : loading ? (
        <div className="py-20 text-center space-y-6">
          <div className="relative inline-block">
             <div className="w-24 h-24 border-4 border-green-100 border-t-green-600 rounded-full animate-spin"></div>
             <Globe className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-green-600 animate-pulse" size={32} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-stone-800">{dict.groundingQuery}</h3>
            <p className="text-stone-400 font-medium">{dict.scanningDatabases}</p>
          </div>
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-bottom-10 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-stone-100 shadow-2xl p-8 md:p-12 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8">
               <ShieldCheck size={32} className="text-green-600 opacity-20" />
            </div>
            <div className="prose prose-stone max-w-none leading-relaxed prose-h1:text-green-800 prose-h2:text-green-700">
               <div dangerouslySetInnerHTML={{ __html: formatMarkdown(result.text) }} />
            </div>

            {result.sources.length > 0 && (
              <div className="mt-12 pt-12 border-t border-stone-100">
                <h4 className="text-sm font-black uppercase tracking-widest text-stone-400 mb-6 flex items-center gap-2">
                   {dict.verifiedSources} ({result.sources.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.sources.map((s: any, i: number) => (
                    <a 
                      key={i} 
                      href={s.uri} 
                      target="_blank" 
                      rel="noreferrer"
                      className="group flex items-center justify-between p-4 bg-stone-50 hover:bg-green-50 rounded-2xl border border-stone-100 transition-all"
                    >
                      <span className="text-sm font-bold text-stone-600 group-hover:text-green-700 truncate mr-4">{s.title}</span>
                      <ExternalLink size={14} className="text-stone-300 group-hover:text-green-600 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const AnalysisTypeCard: React.FC<{ icon: React.ReactNode; title: string; desc: string }> = ({ icon, title, desc }) => (
  <div className="bg-white p-8 rounded-3xl border border-stone-200 flex flex-col items-center text-center space-y-4">
    <div className="w-16 h-16 bg-stone-50 rounded-2xl flex items-center justify-center border border-stone-100">
      {icon}
    </div>
    <h4 className="font-bold text-stone-900">{title}</h4>
    <p className="text-xs text-stone-400 font-medium leading-relaxed">{desc}</p>
  </div>
);

function formatMarkdown(text: string) {
  return text
    .replace(/^# (.*$)/gm, '<h1 class="text-3xl font-black mb-6">$1</h1>')
    .replace(/^## (.*$)/gm, '<h2 class="text-2xl font-bold mt-8 mb-4">$1</h2>')
    .replace(/^### (.*$)/gm, '<h3 class="text-xl font-bold mt-6 mb-3">$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-black text-stone-900">$1</strong>')
    .replace(/^\* (.*$)/gm, '<li class="ml-4 mb-2 list-disc">$1</li>')
    .replace(/\n/g, '<br/>');
}

export default DeepResearch;
