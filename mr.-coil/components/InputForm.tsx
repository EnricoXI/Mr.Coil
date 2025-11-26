import React, { useState } from 'react';
import { CoilConfig, MaterialType, CoilStyle } from '../types';
import { COMMON_AWG, COMMON_DIAMETERS, OUTER_AWG, RIBBON_WIDTHS, RIBBON_THICKNESSES, COMMON_MM_WIRES } from '../constants';
import { awgToMm } from '../utils/calculations';

interface InputFormProps {
  config: CoilConfig;
  onChange: (newConfig: CoilConfig) => void;
}

const InputForm: React.FC<InputFormProps> = ({ config, onChange }) => {
  const [activeControl, setActiveControl] = useState<'diameter' | 'wraps' | null>(null);

  const update = (key: keyof CoilConfig, value: any) => {
    onChange({ ...config, [key]: value });
  };

  const isRibbon = config.style === CoilStyle.RIBBON;
  const isComplex = config.style === CoilStyle.CLAPTON || config.style === CoilStyle.FUSED_CLAPTON || config.style === CoilStyle.ALIEN;
  const isTwisted = config.style === CoilStyle.TWISTED;
  const hasMultipleCores = config.style === CoilStyle.FUSED_CLAPTON || config.style === CoilStyle.ALIEN;

  // Helper for Diameter Slider
  const currentDiaIndex = COMMON_DIAMETERS.indexOf(config.innerDiameter);
  const handleDiaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const index = parseInt(e.target.value);
    if (COMMON_DIAMETERS[index]) {
      update('innerDiameter', COMMON_DIAMETERS[index]);
    }
  };

  // Helper for Wire Size Dropdown logic
  const wireOptions = config.isAwg ? COMMON_AWG : COMMON_MM_WIRES;
  const isWirePreset = wireOptions.includes(config.wireSize);

  const handleWireDropdownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === 'custom') {
      update('wireSize', 0.00); 
    } else {
      update('wireSize', parseFloat(val));
    }
  };

  // Common styles
  const labelStyle = "text-[11px] font-bold text-vape-muted uppercase tracking-wider mb-2 block";
  const selectStyle = "w-full bg-white border border-slate-200 hover:border-vape-primary/50 text-vape-text font-semibold rounded-xl px-3 py-2.5 focus:ring-4 focus:ring-vape-primary/10 focus:border-vape-primary outline-none text-sm shadow-sm h-[42px] appearance-none text-center transition-all cursor-pointer";
  const chevronIcon = (
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-vape-muted">
        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
    </div>
  );

  // Unified Toggle Styles
  const toggleContainerClass = "flex bg-slate-100 p-1 rounded-xl border border-slate-200";
  const toggleBtnBase = "flex-1 px-1 sm:px-4 py-2 rounded-lg text-[9px] sm:text-[10px] font-bold uppercase tracking-tight sm:tracking-wider transition-all duration-300 flex items-center justify-center whitespace-nowrap overflow-hidden";
  const toggleBtnActive = "bg-white text-vape-primary shadow-sm ring-1 ring-black/5 scale-100";
  const toggleBtnInactive = "text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 scale-95";

  return (
    <div className="space-y-6 text-vape-text">
      
      {/* --- ROW 1: Setup & Material --- */}
      <div className="grid grid-cols-12 gap-3 sm:gap-5">
        {/* Setup Type (5 cols mobile -> 4 cols desktop) */}
        <div className="col-span-5 sm:col-span-4">
           <label className={`${labelStyle} text-left pl-1`}>Setup</label>
           <div className={toggleContainerClass}>
            <button
              onClick={() => update('setup', 'single')}
              className={`${toggleBtnBase} ${config.setup === 'single' ? toggleBtnActive : toggleBtnInactive}`}
            >
              Singolo
            </button>
            <button
              onClick={() => update('setup', 'dual')}
              className={`${toggleBtnBase} ${config.setup === 'dual' ? toggleBtnActive : toggleBtnInactive}`}
            >
              Dual
            </button>
          </div>
        </div>

        {/* Material (7 cols mobile -> 8 cols desktop) */}
        <div className="col-span-7 sm:col-span-8">
          <label className={`${labelStyle} text-left pl-1`}>Materiale</label>
          <div className="relative group hover:-translate-y-0.5 transition-transform duration-300">
            <select 
              value={config.material}
              onChange={(e) => update('material', e.target.value)}
              className={selectStyle}
              style={{ textAlignLast: 'center' }}
            >
              {Object.values(MaterialType).map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            {chevronIcon}
          </div>
        </div>
      </div>

      {/* --- ROW 2: Coil Style --- */}
      <div>
         <label className={`${labelStyle} text-left pl-1`}>Stile Coil</label>
         <div className="relative group hover:-translate-y-0.5 transition-transform duration-300">
            <select
                value={config.style}
                onChange={(e) => update('style', e.target.value)}
                className={selectStyle}
                style={{ textAlignLast: 'center' }}
            >
                {Object.values(CoilStyle).map((style) => (
                  <option key={style} value={style}>{style}</option>
                ))}
            </select>
            {chevronIcon}
         </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent my-4"></div>

      {/* --- DYNAMIC SECTION --- */}
      
      {/* 1. CORE / MAIN WIRE */}
      {!isRibbon && (
        <div className="animate-slide-up origin-top">
          
          <div className="flex justify-between items-end mb-2.5">
            <label className={`${labelStyle} mb-0 pl-1`}>
              {isComplex || isTwisted ? 'Core (Nucleo)' : 'Filo'}
            </label>
            
            {/* Unified Toggle for AWG/MM */}
            <div className={toggleContainerClass}>
              <button 
                onClick={() => update('isAwg', true)} 
                className={`${toggleBtnBase} ${config.isAwg ? toggleBtnActive : toggleBtnInactive}`}
              >
                AWG
              </button>
              <button 
                onClick={() => update('isAwg', false)} 
                className={`${toggleBtnBase} ${!config.isAwg ? toggleBtnActive : toggleBtnInactive}`}
              >
                MM
              </button>
            </div>
          </div>
          
          {/* Wire Selection */}
          <div className="relative hover:-translate-y-0.5 transition-transform duration-300">
            {!config.isAwg && !isWirePreset ? (
               // Custom Input Mode
               <div className="flex gap-3 animate-pop-in">
                  <div className="relative w-full group">
                     <input 
                        type="number" 
                        step="0.01" 
                        value={config.wireSize} 
                        onChange={(e) => update('wireSize', parseFloat(e.target.value))} 
                        className="w-full bg-white border-2 border-vape-secondary/30 text-vape-text font-bold rounded-xl p-2.5 focus:ring-4 focus:ring-vape-secondary/10 focus:border-vape-secondary outline-none text-sm shadow-sm h-[42px] text-center"
                        placeholder="0.00"
                        autoFocus
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-vape-muted font-bold">mm</span>
                  </div>
                  <button 
                    onClick={() => update('wireSize', 0.40)} 
                    className="px-5 bg-slate-50 hover:bg-slate-100 text-vape-muted border border-slate-200 hover:border-slate-300 rounded-xl text-[10px] font-bold h-[42px] transition-all active:scale-95"
                  >
                    Lista
                  </button>
               </div>
            ) : (
               // Dropdown Mode
               <div className="relative group">
                 <select
                    value={isWirePreset ? config.wireSize : 'custom'}
                    onChange={handleWireDropdownChange}
                    className={selectStyle}
                    style={{ textAlignLast: 'center' }}
                 >
                    {wireOptions.map((val) => (
                      <option key={val} value={val}>
                        {config.isAwg ? `${val} ga` : `${val.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} mm`}
                      </option>
                    ))}
                    {!config.isAwg && <option value="custom" className="font-bold text-vape-secondary bg-slate-50">Custom Size...</option>}
                 </select>
                 {chevronIcon}
               </div>
            )}
          </div>

          <div className="text-right text-[10px] text-vape-muted/70 font-mono mt-1.5 pr-2 h-3 font-medium tracking-tight">
             {config.isAwg && `Ø Reale: ${awgToMm(config.wireSize).toFixed(3)} mm`}
          </div>

        </div>
      )}

      {/* 2. RIBBON */}
      {isRibbon && (
         <div className="grid grid-cols-2 gap-5 animate-slide-up">
            <div>
              <label className={labelStyle}>Larghezza</label>
              <div className="relative hover:-translate-y-0.5 transition-transform">
                <select value={config.ribbonWidth} onChange={(e) => update('ribbonWidth', parseFloat(e.target.value))} className={selectStyle} style={{ textAlignLast: 'center'}}>
                    {RIBBON_WIDTHS.map(w => <option key={w} value={w}>{w} mm</option>)}
                </select>
                {chevronIcon}
              </div>
            </div>
            <div>
              <label className={labelStyle}>Spessore</label>
              <div className="relative hover:-translate-y-0.5 transition-transform">
                <select value={config.ribbonThickness} onChange={(e) => update('ribbonThickness', parseFloat(e.target.value))} className={selectStyle} style={{ textAlignLast: 'center'}}>
                    {RIBBON_THICKNESSES.map(t => <option key={t} value={t}>{t} mm</option>)}
                </select>
                {chevronIcon}
              </div>
            </div>
         </div>
      )}

      {/* 3. COMPLEX EXTRAS */}
      {isComplex && (
        <div className="bg-green-50/50 p-4 rounded-2xl border border-green-100 space-y-4 animate-slide-up shadow-sm">
           {hasMultipleCores && (
             <div>
                <label className="text-[10px] font-bold text-vape-primary uppercase tracking-wide block mb-2">Anime (Cores)</label>
                <div className="flex gap-3 h-9">
                   {[2,3,4,5].map(n => (
                      <button 
                        key={n} 
                        onClick={() => update('cores', n)} 
                        className={`w-10 rounded-lg border text-[11px] font-bold transition-all duration-200 active:scale-90 ${config.cores === n ? 'bg-vape-primary border-vape-primary text-white shadow-lg shadow-green-200 scale-105' : 'bg-white border-green-200 text-green-700 hover:bg-green-100 hover:scale-105'}`}
                      >
                        x{n}
                      </button>
                   ))}
                   <div className="flex-1 flex items-center bg-white border border-green-200 rounded-lg px-2 hover:border-vape-primary focus-within:ring-2 focus-within:ring-vape-primary/20 transition-all shadow-sm">
                      <span className="text-[9px] font-bold text-green-600 uppercase mr-2">Custom</span>
                      <input 
                        type="number" 
                        min="1" 
                        max="20"
                        value={config.cores}
                        onChange={(e) => update('cores', parseInt(e.target.value) || 2)}
                        className="w-full text-right text-xs font-bold text-vape-text outline-none bg-transparent h-full"
                      />
                   </div>
                </div>
             </div>
           )}
           <div>
              <label className="text-[10px] font-bold text-vape-primary uppercase tracking-wide block mb-2">Wrap Esterno</label>
              <div className="grid grid-cols-6 gap-2">
                {OUTER_AWG.map((awg) => (
                  <button 
                    key={awg} 
                    onClick={() => update('outerSize', awg)} 
                    className={`py-1.5 rounded-lg border text-[10px] font-semibold transition-all duration-200 active:scale-95 ${config.outerSize === awg ? 'border-vape-primary bg-vape-primary text-white shadow-lg shadow-green-200 scale-105' : 'border-green-200 bg-white text-green-700 hover:bg-green-100 hover:scale-105'}`}
                  >
                    {awg}g
                  </button>
                ))}
              </div>
           </div>
        </div>
      )}

      <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent my-4"></div>

      {/* --- ROW 3: Sliders --- */}
      
      {/* Diameter Slider */}
      <div 
        className={`space-y-3 rounded-2xl p-4 -mx-4 transition-all duration-500 border ${activeControl === 'diameter' ? 'bg-green-50/80 border-green-100 shadow-sm' : 'bg-transparent border-transparent'}`}
      >
        <div className="flex justify-between items-center">
             <label className={`${labelStyle} mb-0`}>Diametro (mm)</label>
             <span className={`text-base font-bold font-mono transition-all duration-300 ${activeControl === 'diameter' ? 'text-vape-primary scale-125 translate-x-[-10px]' : 'text-slate-400'}`}>
                {config.innerDiameter.toFixed(2)} <span className="text-xs">mm</span>
             </span>
        </div>
        
        <input 
          type="range" 
          min="0" 
          max={COMMON_DIAMETERS.length - 1} 
          step="1"
          value={currentDiaIndex !== -1 ? currentDiaIndex : 6} 
          onChange={handleDiaChange}
          onMouseDown={() => setActiveControl('diameter')}
          onTouchStart={() => setActiveControl('diameter')}
          onMouseUp={() => setActiveControl(null)}
          onTouchEnd={() => setActiveControl(null)}
          className={`w-full bg-slate-200 rounded-full appearance-none cursor-pointer accent-vape-primary transition-all duration-300 ${activeControl === 'diameter' ? 'h-3 shadow-inner bg-green-200/50' : 'h-1.5'}`}
        />
        <div className="flex justify-between text-[9px] text-vape-muted/60 px-1 font-mono font-medium">
            <span>{COMMON_DIAMETERS[0]}</span>
            <span>{COMMON_DIAMETERS[COMMON_DIAMETERS.length - 1]}</span>
        </div>
      </div>

      {/* Wraps Slider & Legs */}
      <div className="grid grid-cols-12 gap-6 pt-1 items-center">
        <div className={`col-span-8 space-y-3 rounded-2xl p-4 -mx-4 transition-all duration-500 border ${activeControl === 'wraps' ? 'bg-green-50/80 border-green-100 shadow-sm' : 'bg-transparent border-transparent'}`}>
             <div className="flex justify-between items-center">
                <label className={`${labelStyle} mb-0`}>Spire (Wraps)</label>
                <span className={`text-base font-bold font-mono transition-all duration-300 ${activeControl === 'wraps' ? 'text-vape-primary scale-125 translate-x-[-10px]' : 'text-slate-400'}`}>
                  {config.wraps}
                </span>
             </div>
            <input 
              type="range" 
              min="3" 
              max="12" 
              step="1" 
              value={config.wraps} 
              onChange={(e) => update('wraps', Number(e.target.value))}
              onMouseDown={() => setActiveControl('wraps')}
              onTouchStart={() => setActiveControl('wraps')}
              onMouseUp={() => setActiveControl(null)}
              onTouchEnd={() => setActiveControl(null)}
              className={`w-full bg-slate-200 rounded-full appearance-none cursor-pointer accent-vape-primary transition-all duration-300 ${activeControl === 'wraps' ? 'h-3 shadow-inner bg-green-200/50' : 'h-1.5'}`} 
            />
        </div>
        <div className="col-span-4 space-y-2 pl-2">
            <label className={`${labelStyle} text-right`}>Gambette</label>
             <div className="flex items-center justify-end gap-1.5 bg-white rounded-xl border border-slate-200 p-1 hover:border-vape-primary/50 focus-within:ring-2 focus-within:ring-vape-primary/20 transition-all shadow-sm h-[42px] hover:-translate-y-0.5">
               <input type="number" value={config.legLength} onChange={(e) => update('legLength', parseFloat(e.target.value))} className="w-full bg-transparent text-vape-text font-bold text-sm rounded text-right outline-none" />
              <span className="text-[10px] font-bold text-vape-muted pr-2">mm</span>
             </div>
        </div>
      </div>

    </div>
  );
};

export default InputForm;