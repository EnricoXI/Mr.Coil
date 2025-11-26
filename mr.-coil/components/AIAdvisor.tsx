import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { CalculationResult, CoilConfig } from '../types';

interface AIAdvisorProps {
  config: CoilConfig;
  result: CalculationResult;
}

const AIAdvisor: React.FC<AIAdvisorProps> = ({ config, result }) => {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAdvice = async () => {
    setLoading(true);
    setError(null);
    setAdvice(null);

    try {
      if (!process.env.API_KEY) {
         throw new Error("API Key mancante.");
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `
        Analisi breve coil svapo (Max 80 parole, Markdown):
        Config: ${config.material}, ${config.style}, ${config.setup}, ${config.wireSize}${config.isAwg ? 'ga' : 'mm'}, ID ${config.innerDiameter}, ${config.wraps} wraps.
        Risultati: ${result.resistance.toFixed(2)} Ohm, ${result.surfaceArea.toFixed(2)} mm².
        
        Dammi: 1. MTL o DL? 2. Sicurezza. 3. Watt ideali.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      setAdvice(response.text || "Errore risposta.");
    } catch (err: any) {
      console.error(err);
      setError("AI non disponibile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-white to-green-50/20 backdrop-blur-md border border-white rounded-3xl p-6 shadow-lg relative overflow-hidden ring-1 ring-green-100 transition-all hover:shadow-xl">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-emerald-500 opacity-80"></div>
      
      <div className="flex items-center justify-between mb-4 relative z-10">
        <h3 className="text-xs font-bold text-vape-primary flex items-center gap-2 uppercase tracking-wide">
          <span className="p-1.5 bg-green-100 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </span>
          AI Advisor
        </h3>
        {!advice && !loading && (
          <button 
            onClick={getAdvice}
            className="text-[10px] bg-white hover:bg-green-50 text-vape-primary px-4 py-2 rounded-xl font-bold transition-all border border-green-200 shadow-sm hover:shadow-md hover:border-green-300 active:scale-95 uppercase tracking-wide animate-pop-in"
          >
            Chiedi Analisi
          </button>
        )}
      </div>

      {loading && (
        <div className="space-y-4 py-2">
          {/* Shimmer Effect */}
          <div className="relative overflow-hidden h-2.5 bg-green-100/50 rounded-full w-full">
             <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-green-200/50 to-transparent"></div>
          </div>
          <div className="relative overflow-hidden h-2.5 bg-green-100/30 rounded-full w-5/6">
             <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-green-200/50 to-transparent" style={{ animationDelay: '0.2s' }}></div>
          </div>
          <div className="relative overflow-hidden h-2.5 bg-green-100/20 rounded-full w-4/6">
             <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-green-200/50 to-transparent" style={{ animationDelay: '0.4s' }}></div>
          </div>
          <style>{`
            @keyframes shimmer {
              100% { transform: translateX(100%); }
            }
          `}</style>
        </div>
      )}

      {error && <div className="text-xs text-red-500 font-medium bg-red-50 p-3 rounded-xl border border-red-100 animate-pop-in">{error}</div>}

      {advice && (
        <div className="prose prose-xs max-w-none text-slate-600 leading-relaxed bg-white/70 p-4 rounded-2xl border border-green-100 backdrop-blur-sm animate-slide-up shadow-sm">
           {advice.split('\n').map((line, i) => {
             if (line.startsWith('- ') || line.startsWith('* ')) return <div key={i} className="ml-2 mb-1 text-[11px] flex items-start gap-2"><span className="text-vape-primary mt-1.5 w-1.5 h-1.5 rounded-full bg-vape-primary block"></span><span>{line.substring(2)}</span></div>
             if (line.startsWith('###') || line.startsWith('**')) return <div key={i} className="font-bold text-[11px] text-vape-primary mt-3 mb-1 uppercase tracking-wide border-b border-green-100 pb-0.5">{line.replace(/\*\*/g, '').replace(/###/g, '')}</div>
             if (line.trim() === '') return null;
             return <p key={i} className="text-[11px] mb-2">{line}</p>
           })}
           <div className="mt-4 text-right">
              <button onClick={getAdvice} className="text-[10px] font-bold text-vape-muted hover:text-vape-primary transition-colors uppercase tracking-wider flex items-center justify-end gap-1 ml-auto group">
                <svg className="transition-transform group-hover:rotate-180 duration-500" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.3"/></svg>
                Rigenera
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default AIAdvisor;