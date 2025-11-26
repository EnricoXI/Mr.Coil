import React, { useState, useEffect, useRef } from 'react';
import { CoilConfig, MaterialType, CalculationResult, CoilStyle, SavedBuild } from './types';
import { calculateCoil } from './utils/calculations';
import InputForm from './components/InputForm';
import ResultsPanel from './components/ResultsPanel';
import AIAdvisor from './components/AIAdvisor';
import SavedBuilds from './components/SavedBuilds';

const App: React.FC = () => {
  // Initial State
  const [config, setConfig] = useState<CoilConfig>({
    style: CoilStyle.ROUND,
    material: MaterialType.KANTHAL_A1,
    isAwg: true,
    wireSize: 24, // 24g default core
    innerDiameter: 3.0, // 3mm default
    wraps: 6,
    legLength: 10,
    setup: 'single',
    // Complex coil defaults
    cores: 3, 
    outerSize: 36, // 36g default wrap
    // Ribbon defaults
    ribbonWidth: 0.8,
    ribbonThickness: 0.1
  });

  const [wattage, setWattage] = useState<number>(40);
  const [savedBuilds, setSavedBuilds] = useState<SavedBuild[]>([]);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'info'} | null>(null);
  
  // Modal State for Save/Rename/Delete
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    mode: 'save' | 'rename' | 'delete';
    buildId?: number;
    inputValue: string;
  }>({
    isOpen: false,
    mode: 'save',
    inputValue: ''
  });

  const [result, setResult] = useState<CalculationResult>({
    resistance: 0,
    surfaceArea: 0,
    wireLength: 0,
    currentHeatFlux: 0
  });

  // PWA Install Prompt State
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  // Focus ref for modal input
  const modalInputRef = useRef<HTMLInputElement>(null);

  // Focus input when modal opens
  useEffect(() => {
    if (modalState.isOpen && modalState.mode !== 'delete' && modalInputRef.current) {
      setTimeout(() => modalInputRef.current?.focus(), 200);
    }
  }, [modalState.isOpen, modalState.mode]);

  // Toast Timer
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
  };

  // Load Saved Builds
  useEffect(() => {
    const saved = localStorage.getItem('svapaland_saved_builds');
    if (saved) {
      try {
        setSavedBuilds(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved builds");
      }
    }
    
    // PWA Install Event
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    });
  }, []);

  const handleInstallClick = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        setInstallPrompt(null);
      }
    });
  };

  // Recalculate
  useEffect(() => {
    const res = calculateCoil(config, wattage);
    setResult(res);
  }, [config, wattage]);

  // --- SAVE / RENAME / DELETE LOGIC ---

  const openSaveModal = () => {
    setModalState({
      isOpen: true,
      mode: 'save',
      inputValue: `${config.style} - ${config.material}`
    });
  };

  const openRenameModal = (id: number) => {
    const build = savedBuilds.find(b => b.id === id);
    if (!build) return;
    setModalState({
      isOpen: true,
      mode: 'rename',
      buildId: id,
      inputValue: build.name
    });
  };

  const handleDelete = (id: number) => {
    setModalState({
      isOpen: true,
      mode: 'delete',
      buildId: id,
      inputValue: ''
    });
  };

  const handleModalSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();

    // Delete
    if (modalState.mode === 'delete' && modalState.buildId) {
        const updatedBuilds = savedBuilds.filter(b => b.id !== modalState.buildId);
        setSavedBuilds(updatedBuilds);
        localStorage.setItem('svapaland_saved_builds', JSON.stringify(updatedBuilds));
        showToast('Eliminato', 'info');
        setModalState({ ...modalState, isOpen: false });
        return;
    }

    // Save/Rename
    const name = modalState.inputValue.trim();
    if (!name) return;

    if (modalState.mode === 'save') {
      const newBuild: SavedBuild = {
        id: Date.now(),
        name,
        config: { ...config },
        wattage,
        resistance: result.resistance,
        date: new Date().toISOString()
      };
      
      const updatedBuilds = [newBuild, ...savedBuilds];
      setSavedBuilds(updatedBuilds);
      localStorage.setItem('svapaland_saved_builds', JSON.stringify(updatedBuilds));
      showToast('Configurazione salvata!');
    } else if (modalState.mode === 'rename' && modalState.buildId) {
      const updatedBuilds = savedBuilds.map(b => 
        b.id === modalState.buildId ? { ...b, name } : b
      );
      setSavedBuilds(updatedBuilds);
      localStorage.setItem('svapaland_saved_builds', JSON.stringify(updatedBuilds));
      showToast('Rinominato');
    }

    setModalState({ ...modalState, isOpen: false });
  };

  const closeModal = () => {
    setModalState({ ...modalState, isOpen: false });
  };

  const handleLoad = (build: SavedBuild) => {
    setConfig(build.config);
    setWattage(build.wattage);
    showToast(`Caricato: ${build.name}`, 'info');
  };

  const getModalTitle = () => {
    switch (modalState.mode) {
      case 'save': return 'Nuova Configurazione';
      case 'rename': return 'Rinomina Configurazione';
      case 'delete': return 'Elimina Configurazione';
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-vape-text p-3 md:p-6 font-sans selection:bg-vape-secondary selection:text-white overflow-x-hidden">
      <div className="max-w-6xl mx-auto relative">
        
        {/* Toast Notification */}
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] animate-in fade-in slide-in-from-top-4 duration-500 ease-spring">
             <div className={`px-6 py-3 rounded-2xl shadow-2xl border border-white/20 text-sm font-bold text-white flex items-center gap-3 backdrop-blur-md ${toast.type === 'success' ? 'bg-vape-primary/90' : 'bg-vape-secondary/90'}`}>
                {toast.type === 'success' && (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                )}
                {toast.message}
             </div>
          </div>
        )}

        {/* Modal Overlay */}
        {modalState.isOpen && (
          <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-pop-in ring-1 ring-black/5">
              <div className="bg-slate-50 border-b border-slate-100 p-5 flex justify-between items-center">
                <h3 className={`font-bold text-base ${modalState.mode === 'delete' ? 'text-red-600' : 'text-vape-text'}`}>
                  {getModalTitle()}
                </h3>
                <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-full p-1.5 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
              <form onSubmit={handleModalSubmit} className="p-6 space-y-6">
                
                {modalState.mode === 'delete' ? (
                   <div className="text-sm text-slate-600 font-medium bg-red-50 p-4 rounded-xl border border-red-100 animate-in slide-in-from-bottom-2">
                     Sei sicuro di voler eliminare questa configurazione salvata?
                     <div className="text-xs text-red-500 mt-2 font-bold flex items-center gap-1.5">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="12" y1="21" x2="12" y2="21"></line></svg>
                        L'azione non può essere annullata.
                     </div>
                   </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-vape-muted uppercase tracking-wider mb-2.5 ml-1">Nome Configurazione</label>
                    <input 
                      ref={modalInputRef}
                      type="text" 
                      value={modalState.inputValue}
                      onChange={(e) => setModalState({...modalState, inputValue: e.target.value})}
                      className="w-full bg-white text-vape-text border-2 border-slate-200 rounded-xl p-3.5 text-base font-medium focus:ring-4 focus:ring-vape-primary/10 focus:border-vape-primary outline-none transition-all shadow-sm placeholder:text-slate-300"
                      placeholder="Es: MTL Tabacco 28ga..."
                    />
                  </div>
                )}

                <div className="flex gap-3 justify-end pt-2">
                  <button 
                    type="button" 
                    onClick={closeModal}
                    className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm active:scale-95"
                  >
                    Annulla
                  </button>
                  <button 
                    type="submit" 
                    className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all shadow-md active:scale-95 ${
                      modalState.mode === 'delete' 
                        ? 'bg-red-500 hover:bg-red-600 border border-red-600 shadow-red-200' 
                        : 'bg-vape-primary hover:bg-green-700 border border-vape-primary shadow-green-200'
                    }`}
                  >
                    {modalState.mode === 'save' ? 'Salva' : modalState.mode === 'rename' ? 'Rinomina' : 'Elimina'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Compact Header */}
        <header className="mb-8 flex flex-col sm:flex-row justify-between items-center gap-6 pb-6 animate-enter-slow">
          <div className="flex items-center justify-center gap-6 w-full sm:w-auto relative group">
            
            {/* Technical Coil Drawing Icon with Animation */}
            <div className="text-black shrink-0 drop-shadow-md cursor-default transform transition-transform duration-700 hover:rotate-[360deg] hover:scale-110 ease-spring">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 32" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className="w-24 h-14">
                    {/* Legs */}
                    <path d="M2 26 L12 26" strokeWidth="5" />
                    <path d="M52 26 L62 26" strokeWidth="5" />

                    {/* Back Wires (Thin, Grey/Opacity) */}
                    <path d="M20 6 C 25 6, 25 26, 22 26" strokeWidth="3" className="opacity-30" />
                    <path d="M30 6 C 35 6, 35 26, 32 26" strokeWidth="3" className="opacity-30" />
                    <path d="M40 6 C 45 6, 45 26, 42 26" strokeWidth="3" className="opacity-30" />
                    <path d="M50 6 C 55 6, 55 26, 52 26" strokeWidth="3" className="opacity-30" />

                    {/* Front Wires (Thick, Bold) */}
                    {/* 1 */} <path d="M12 26 C 12 14, 15 6, 20 6" strokeWidth="6" />
                    {/* 2 */} <path d="M22 26 C 22 14, 25 6, 30 6" strokeWidth="6" />
                    {/* 3 */} <path d="M32 26 C 32 14, 35 6, 40 6" strokeWidth="6" />
                    {/* 4 */} <path d="M42 26 C 42 14, 45 6, 50 6" strokeWidth="6" />
                </svg>
            </div>

            <div className="text-left flex flex-col justify-center">
                <h1 className="text-4xl font-black text-vape-secondary tracking-tighter leading-none drop-shadow-sm transition-colors group-hover:text-sky-700">
                Mr. Coil
                </h1>
                <p className="text-xs text-vape-primary uppercase tracking-[0.25em] font-extrabold mt-1.5 ml-0.5">Coil Builder AI</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {installPrompt && (
              <button 
                onClick={handleInstallClick}
                className="bg-vape-secondary text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg shadow-sky-200 hover:bg-sky-700 hover:shadow-sky-300 transition-all active:scale-95 flex items-center gap-2 animate-pop-in"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Installa App
              </button>
            )}
            <div className="text-[11px] text-vape-primary bg-white px-4 py-2 rounded-full border border-green-100 font-bold flex items-center gap-2 shadow-sm hover:shadow-md transition-shadow cursor-default">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              AI Powered
            </div>
          </div>
        </header>

        {/* Dense Grid with Staggered Entrance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Inputs (7 cols) */}
          <div className="lg:col-span-7 space-y-6 animate-enter-delayed">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl shadow-slate-200/60 border border-white ring-1 ring-slate-100">
              <InputForm config={config} onChange={setConfig} />
            </div>
          </div>

          {/* Right Column: Results & AI & Saved (5 cols) */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-6 animate-enter-delayed" style={{ animationDelay: '0.2s' }}>
            <ResultsPanel result={result} wattage={wattage} setWattage={setWattage} />
            <AIAdvisor config={config} result={result} />
            <SavedBuilds 
              builds={savedBuilds} 
              onLoad={handleLoad} 
              onDelete={handleDelete}
              onRename={openRenameModal} 
              onSaveCurrent={openSaveModal} 
            />
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;