import React from 'react';
import { SavedBuild, CoilStyle } from '../types';

interface SavedBuildsProps {
  builds: SavedBuild[];
  onLoad: (build: SavedBuild) => void;
  onDelete: (id: number) => void;
  onRename: (id: number) => void;
  onSaveCurrent: () => void;
}

const SavedBuilds: React.FC<SavedBuildsProps> = ({ builds, onLoad, onDelete, onRename, onSaveCurrent }) => {
  
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: '2-digit', year: '2-digit' }).format(date);
    } catch (e) {
      return '';
    }
  };

  const getBuildDetails = (config: SavedBuild['config']) => {
    const parts = [];
    parts.push(config.setup === 'dual' ? 'Dual' : 'Single');
    parts.push(`Ø ${config.innerDiameter}mm`);
    parts.push(`${config.wraps} wraps`);

    if (config.style === CoilStyle.RIBBON) {
        parts.push(`Ribbon ${config.ribbonWidth}x${config.ribbonThickness}`);
    } else {
        const coreInfo = config.isAwg ? `${config.wireSize}ga` : `${config.wireSize}mm`;
        parts.push(coreInfo);
        
        if (config.style === CoilStyle.FUSED_CLAPTON || config.style === CoilStyle.ALIEN) {
             parts.push(`x${config.cores}`);
        }
        if (config.style === CoilStyle.CLAPTON || config.style === CoilStyle.FUSED_CLAPTON || config.style === CoilStyle.ALIEN) {
            parts.push(`+ ${config.outerSize}ga`);
        }
    }
    return parts.join(' • ');
  };

  return (
    <div className="bg-white/90 backdrop-blur-md border border-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 flex flex-col h-full max-h-[500px] ring-1 ring-slate-100 transition-all">
      <div className="flex items-center justify-between mb-6 flex-shrink-0">
        <h3 className="text-xs font-bold text-vape-text uppercase tracking-wider flex items-center gap-2">
            <span className="p-1.5 bg-vape-primary/10 rounded-lg text-vape-primary">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            </span>
            Libreria
        </h3>
        <button 
          onClick={onSaveCurrent}
          className="text-[10px] bg-vape-primary hover:bg-green-600 text-white px-4 py-2 rounded-xl font-bold transition-all shadow-md shadow-green-200 hover:shadow-green-400 hover:-translate-y-0.5 flex items-center gap-1.5 active:scale-95 uppercase tracking-wide"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Salva
        </button>
      </div>

      {builds.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 text-vape-muted transition-all animate-pop-in">
           <div className="p-4 bg-white rounded-full shadow-sm mb-4">
               <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-40 text-slate-400"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
           </div>
           <p className="text-sm font-bold text-slate-700">Libreria Vuota</p>
           <p className="text-[10px] opacity-60 mt-1 max-w-[150px]">Configura la tua coil e salvala per ritrovarla qui.</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3 min-h-0 py-1">
          {builds.map((build, index) => (
            <div 
              key={build.id} 
              className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-lg hover:shadow-slate-200/50 hover:border-vape-secondary/30 transition-all duration-300 relative group transform hover:-translate-y-1 animate-enter"
              style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}
            >
              
              {/* Top Row: Name & Badges */}
              <div className="flex items-start justify-between gap-2 mb-3">
                 <div className="min-w-0">
                    <h4 className="font-bold text-sm text-vape-text truncate leading-tight group-hover:text-vape-secondary transition-colors" title={build.name}>{build.name}</h4>
                    <p className="text-[10px] text-vape-muted mt-1 font-medium">{formatDate(build.date)}</p>
                 </div>
                 
                 <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-50 text-vape-text border border-slate-200 shadow-sm">
                        {build.resistance !== undefined ? build.resistance.toFixed(2) : '-.--'}Ω
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-sky-50 text-vape-secondary border border-sky-100 shadow-sm">
                        {build.wattage}W
                    </span>
                 </div>
              </div>

              {/* Middle Row: Technical Details */}
              <div className="bg-slate-50/80 rounded-xl p-3 mb-3 border border-slate-100 group-hover:bg-sky-50/30 transition-colors">
                 <div className="text-[9px] font-bold text-vape-primary uppercase tracking-wide mb-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-vape-primary"></span>
                    {build.config.style}
                 </div>
                 <div className="text-[10px] text-slate-600 font-medium leading-relaxed">
                    {getBuildDetails(build.config)} • {build.config.material}
                 </div>
              </div>

              {/* Bottom Row: Actions */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-50 opacity-80 group-hover:opacity-100 transition-opacity">
                 {/* Load Button */}
                 <button 
                    onClick={() => onLoad(build)}
                    className="flex-1 bg-green-50 hover:bg-vape-primary text-vape-primary hover:text-white border border-green-200 hover:border-vape-primary rounded-xl py-2 px-3 text-[10px] uppercase tracking-wide font-bold transition-all flex items-center justify-center gap-2 group/btn shadow-sm active:scale-95"
                 >
                    Carica
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="opacity-60 group-hover/btn:opacity-100 group-hover/btn:translate-x-0.5 transition-transform"><polyline points="9 18 15 12 9 6"/></svg>
                 </button>

                 {/* Secondary Actions */}
                 <div className="flex items-center gap-1">
                    <button 
                        onClick={() => onRename(build.id)}
                        className="p-2 text-slate-400 hover:text-vape-secondary hover:bg-sky-50 rounded-lg border border-transparent hover:border-sky-100 transition-colors active:scale-90"
                        title="Rinomina"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                    </button>
                    <button 
                        onClick={() => onDelete(build.id)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-100 transition-colors active:scale-90"
                        title="Elimina"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                    </button>
                 </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedBuilds;