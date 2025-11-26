import React, { useState } from 'react';
import { CalculationResult } from '../types';
import { getHeatFluxColor, getHeatFluxLabel } from '../utils/calculations';

interface ResultsPanelProps {
  result: CalculationResult;
  wattage: number;
  setWattage: (w: number) => void;
}

const ResultsPanel: React.FC<ResultsPanelProps> = ({ result, wattage, setWattage }) => {
  const [isActive, setIsActive] = useState(false);
  
  // Calculate voltage: V = sqrt(P * R)
  const voltage = Math.sqrt(wattage * result.resistance);

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-3xl shadow-xl shadow-slate-200/60 border border-white flex flex-col gap-6 ring-1 ring-slate-100 transition-all">
      
      {/* Main Ohm Display - Glass Instrument Style */}
      <div className="flex items-center justify-between bg-gradient-to-br from-slate-50 to-slate-100/50 p-5 rounded-2xl border border-slate-200 relative overflow-hidden group hover:border-vape-border hover:shadow-lg hover:-translate-y-0.5 transition-all duration-500 shadow-inner">
         {result.resistance < 0.1 && (
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-red-500 animate-pulse"></div>
        )}
        <div className="flex flex-col z-10">
            <span className="text-[10px] text-vape-muted uppercase tracking-widest font-bold mb-1 opacity-70">Resistenza</span>
            <div className={`text-5xl font-black font-mono leading-none tracking-tight transition-colors duration-300 drop-shadow-sm flex items-baseline ${result.resistance < 0.1 ? 'text-red-500' : 'text-vape-text'}`}>
              {result.resistance.toFixed(2)}<span className="text-2xl text-slate-400 font-bold ml-1 opacity-50">{result.resistance.toFixed(3).slice(-1)}</span>
              <span className="text-vape-secondary text-3xl ml-2 font-sans">Ω</span>
            </div>
        </div>
        <div className="text-right z-10 bg-white/60 px-4 py-2.5 rounded-xl border border-white shadow-sm backdrop-blur-md transform transition-transform group-hover:scale-105">
             <div className="text-[9px] text-vape-muted uppercase tracking-wider font-bold">Superficie</div>
             <div className="font-mono text-base text-vape-text font-bold mt-0.5">{Math.round(result.surfaceArea)} <span className="text-xs text-slate-400">mm²</span></div>
        </div>
        
        {/* Decorative Background */}
        <div className="absolute right-0 top-0 w-40 h-40 bg-gradient-to-br from-slate-200/20 to-vape-secondary/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
      </div>
      
       {result.resistance < 0.1 && (
            <div className="text-[10px] text-red-600 font-bold text-center bg-red-50 py-2 rounded-xl border border-red-100 animate-pulse flex items-center justify-center gap-2 shadow-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                ATTENZIONE: Resistenza Critica
            </div>
        )}

      {/* Heat Flux Interactive Section */}
      <div 
        className={`rounded-3xl p-5 border-2 transition-all duration-300 ease-out transform ${
          isActive 
            ? 'bg-sky-50/80 border-sky-300 shadow-xl shadow-sky-100 scale-[1.02]' 
            : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-100 hover:shadow-md'
        }`}
      >
        <div className="flex justify-between items-center mb-4">
          <label className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${isActive ? 'text-sky-700' : 'text-vape-muted'}`}>
            <span className={`p-1.5 rounded-full transition-colors ${isActive ? 'bg-sky-200 text-sky-700' : 'bg-slate-100 text-slate-400'}`}>
                <svg className={`transition-all duration-300 ${isActive ? 'scale-110' : ''}`} xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill={isActive ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            </span>
            Potenza (Watt)
          </label>
          <div className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold border transition-all duration-300 ${isActive ? 'bg-sky-500 border-sky-600 text-white shadow-md scale-110' : 'bg-slate-100 border-slate-200 text-vape-muted'}`}>
             {voltage.toFixed(2)} V
          </div>
        </div>
        
        <div className="flex items-end justify-between mb-5 px-1">
             <div className={`flex items-baseline transition-transform duration-300 origin-left ease-spring ${isActive ? 'scale-110' : ''}`}>
                <span className="text-5xl font-black text-black leading-none tracking-tighter">{wattage.toFixed(1)}</span>
                <span className="text-base font-bold text-vape-muted ml-2">W</span>
             </div>
        </div>
        
        <input 
          type="range" 
          min="5" 
          max="150" 
          step="0.5"
          value={wattage}
          onChange={(e) => setWattage(Number(e.target.value))}
          onMouseDown={() => setIsActive(true)}
          onTouchStart={() => setIsActive(true)}
          onMouseUp={() => setIsActive(false)}
          onTouchEnd={() => setIsActive(false)}
          className={`w-full bg-slate-200 rounded-full appearance-none cursor-pointer accent-vape-secondary transition-all duration-300 ${isActive ? 'h-4 shadow-inner bg-sky-200' : 'h-2'}`}
        />

        <div className="flex justify-between items-center mt-6 pt-5 border-t border-slate-200/50">
          <div className="flex flex-col">
            <span className="text-[9px] text-vape-muted uppercase font-bold tracking-wider mb-1">Heat Flux</span>
            <span className={`text-2xl font-black leading-none ${getHeatFluxColor(result.currentHeatFlux)} transition-colors duration-500`}>
              {Math.round(result.currentHeatFlux)} <span className="text-[10px] font-medium opacity-70 text-slate-400">mW/mm²</span>
            </span>
          </div>
          <div className={`px-4 py-2 rounded-xl text-[10px] font-bold border-2 uppercase tracking-wide shadow-sm transition-all duration-500 scale-100 ${getHeatFluxColor(result.currentHeatFlux).replace('text-', 'border-').replace('600', '200').replace('500', '200')} ${getHeatFluxColor(result.currentHeatFlux)} bg-white`}>
            {getHeatFluxLabel(result.currentHeatFlux)}
          </div>
        </div>
      </div>

      {/* Recommended Range Compact - Lift Effect */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-sky-50/50 py-3 px-4 rounded-2xl border border-sky-100 hover:border-sky-300 hover:bg-sky-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-help group" title="Intervallo 'Freddo' consigliato">
            <div className="text-[9px] text-sky-700/70 uppercase font-bold mb-1 tracking-wider group-hover:text-sky-700 transition-colors">Vapore Fresco</div>
            <div className="text-base font-black text-sky-600">~{Math.round((200 * result.surfaceArea) / 1000)} W</div>
        </div>
        <div className="bg-orange-50/50 py-3 px-4 rounded-2xl border border-orange-100 hover:border-orange-300 hover:bg-orange-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-help group" title="Intervallo 'Caldo' consigliato">
            <div className="text-[9px] text-orange-700/70 uppercase font-bold mb-1 tracking-wider group-hover:text-orange-700 transition-colors">Vapore Caldo</div>
            <div className="text-base font-black text-orange-500">~{Math.round((300 * result.surfaceArea) / 1000)} W</div>
        </div>
      </div>
    </div>
  );
};

export default ResultsPanel;