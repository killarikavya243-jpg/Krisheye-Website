
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Language, AdvisoryResult } from '../types';
import { DICTIONARY } from '../constants';
import { Sprout, ChevronRight, Clock, Trash2 } from 'lucide-react';

interface HistoryProps {
  history: AdvisoryResult[];
  language: Language;
}

const History: React.FC<HistoryProps> = ({ history, language }) => {
  const navigate = useNavigate();
  const dict = DICTIONARY[language];

  const clearHistory = () => {
    if (window.confirm(dict.clearHistoryConfirm)) {
      localStorage.removeItem('krisheye_history');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-stone-900">{dict.historyTitle}</h2>
        {history.length > 0 && (
          <button 
            onClick={clearHistory}
            className="text-stone-400 hover:text-red-500 transition-colors p-2"
          >
            <Trash2 size={20} />
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-20 bg-stone-100 rounded-3xl border-2 border-dashed border-stone-200">
          <Sprout className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <p className="text-stone-500">{dict.noHistory}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(`/result/${item.id}`)}
              className="w-full bg-white border border-stone-100 hover:border-green-300 p-4 rounded-2xl flex items-center gap-4 transition-all shadow-sm group text-left"
            >
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-400">
                    <Sprout size={24} />
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-stone-900 truncate">{item.problem}</h4>
                <p className="text-xs text-stone-400 flex items-center gap-1 mt-1">
                  <Clock size={12} /> {new Date(item.timestamp).toLocaleString(language)}
                </p>
              </div>

              <div className={`p-2 rounded-lg text-sm font-bold ${item.confidence > 0.6 ? 'text-green-600 bg-green-50' : 'text-amber-600 bg-amber-50'}`}>
                {Math.round(item.confidence * 100)}%
              </div>

              <ChevronRight className="text-stone-300 group-hover:text-green-600 transition-colors" size={20} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
