
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Language } from '../types';
import { DICTIONARY } from '../constants';
import { Camera, MessageSquare, Info, ChevronRight, Sprout, ShieldCheck, Microscope, Bot, Globe } from 'lucide-react';

interface HomeProps {
  language: Language;
}

const Home: React.FC<HomeProps> = ({ language }) => {
  const navigate = useNavigate();
  const dict = DICTIONARY[language];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Hero Section */}
      <section className="text-center space-y-4 py-6">
        <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest border border-green-100 mb-2">
          <Sprout size={14} /> {dict.heroTagline}
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-stone-900 leading-tight tracking-tighter">
          {dict.heroTitle.split(':')[0]} <br className="hidden md:block"/> {dict.heroTitle.split(':')[1]}
        </h2>
        <p className="text-lg text-stone-500 max-w-xl mx-auto font-medium">
          {dict.heroSubtitle}
        </p>
      </section>

      {/* Main Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        <button
          onClick={() => navigate('/query', { state: { type: 'image' } })}
          className="group relative bg-green-600 hover:bg-green-700 p-8 rounded-[2.5rem] text-left shadow-2xl shadow-green-200 transition-all active:scale-[0.98] overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <Camera size={140} />
          </div>
          <div className="bg-white/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
            <Camera className="text-white w-7 h-7" />
          </div>
          <h3 className="text-2xl font-black text-white mb-2">{dict.scanTitle}</h3>
          <p className="text-green-50 font-medium flex items-center gap-1">
            {dict.scanDesc} <ChevronRight size={18} />
          </p>
        </button>

        <button
          onClick={() => navigate('/chat')}
          className="group relative bg-white border-2 border-stone-100 hover:border-green-300 p-8 rounded-[2.5rem] text-left shadow-xl hover:shadow-2xl transition-all active:scale-[0.98] overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
            <Bot size={140} />
          </div>
          <div className="bg-green-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6">
            <MessageSquare className="text-green-600 w-7 h-7" />
          </div>
          <h3 className="text-2xl font-black text-stone-900 mb-2">{dict.chatTitle}</h3>
          <p className="text-stone-400 font-medium flex items-center gap-1">
            {dict.chatDesc} <ChevronRight size={18} className="text-green-600" />
          </p>
        </button>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10">
        <FeatureItem 
          icon={<Globe className="w-6 h-6 text-blue-600" />}
          title={dict.featureResearchTitle}
          desc={dict.featureResearchDesc}
        />
        <FeatureItem 
          icon={<Bot className="w-6 h-6 text-green-600" />}
          title={dict.featureAiTitle}
          desc={dict.featureAiDesc}
        />
        <FeatureItem 
          icon={<Microscope className="w-6 h-6 text-amber-600" />}
          title={dict.featureLangTitle}
          desc={dict.featureLangDesc}
        />
      </div>

      {/* Trust Card */}
      <div className="bg-stone-900 text-white rounded-[2rem] p-8 flex flex-col md:flex-row items-center gap-6 shadow-2xl shadow-stone-300">
        <div className="bg-stone-800 p-5 rounded-2xl border border-stone-700">
          <ShieldCheck className="w-8 h-8 text-green-400" />
        </div>
        <div>
          <h4 className="font-black text-xl mb-1">{dict.trustTitle}</h4>
          <p className="text-stone-400 font-medium">
            {dict.trustDesc}
          </p>
        </div>
      </div>
    </div>
  );
};

const FeatureItem: React.FC<{ icon: React.ReactNode; title: string; desc: string }> = ({ icon, title, desc }) => (
  <div className="flex flex-col items-center text-center p-6 bg-white rounded-3xl border border-stone-50 shadow-sm hover:shadow-md transition-shadow">
    <div className="bg-stone-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-5">
      {icon}
    </div>
    <h4 className="font-black text-stone-900 mb-2">{title}</h4>
    <p className="text-sm text-stone-400 leading-relaxed font-medium">{desc}</p>
  </div>
);

export default Home;
