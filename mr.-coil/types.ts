export enum MaterialType {
  KANTHAL_A1 = 'Kanthal A1',
  SS316L = 'SS316L',
  NI80 = 'Nichrome 80',
  NI200 = 'Ni200 (Nickel)',
  TI = 'Titanium Grade 1'
}

export enum CoilStyle {
  ROUND = 'Tondo Semplice',
  TWISTED = 'Twisted (Ritorto)',
  CLAPTON = 'Clapton',
  FUSED_CLAPTON = 'Fused Clapton',
  ALIEN = 'Alien',
  RIBBON = 'Ribbon (Piattina)'
}

export interface CoilConfig {
  style: CoilStyle;
  material: MaterialType;
  setup: 'single' | 'dual';
  
  // Coil Dimensions
  innerDiameter: number; // mm
  wraps: number;
  legLength: number; // mm
  
  // Standard / Core Wire
  isAwg: boolean;
  wireSize: number; // AWG or mm (Core for Claptons)
  
  // Complex Coil Specifics
  cores: number; // Number of cores for Fused/Alien
  outerSize: number; // AWG or mm for the Wrap
  
  // Ribbon Specifics
  ribbonWidth: number; // mm
  ribbonThickness: number; // mm
}

export interface CalculationResult {
  resistance: number; // Ohms
  surfaceArea: number; // mm^2
  wireLength: number; // mm
  currentHeatFlux: number; // mW/mm^2 based on test wattage
}

export interface AIMessage {
  role: 'user' | 'model';
  text: string;
}

export interface SavedBuild {
  id: number;
  name: string;
  config: CoilConfig;
  wattage: number;
  resistance?: number;
  date: string;
}