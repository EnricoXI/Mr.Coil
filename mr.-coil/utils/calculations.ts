import { RESISTIVITY_MAP } from "../constants";
import { CoilConfig, CalculationResult, CoilStyle } from "../types";

/**
 * Converts AWG (American Wire Gauge) to Diameter in mm
 */
export const awgToMm = (awg: number): number => {
  if (awg <= 0) return 0;
  return 0.127 * Math.pow(92, (36 - awg) / 39);
};

/**
 * Calculates the properties of the coil based on configuration
 */
export const calculateCoil = (config: CoilConfig, testWattage: number): CalculationResult => {
  const resistivity = RESISTIVITY_MAP[config.material];
  
  // --- GEOMETRY CALCULATIONS ---
  
  let resistanceTotal = 0;
  let totalSurfaceAreaMm2 = 0;
  let totalLengthMm = 0;

  // Helper to get diameter in mm regardless of input mode
  const getDia = (isAwg: boolean, val: number) => isAwg ? awgToMm(val) : val;

  if (config.style === CoilStyle.RIBBON) {
    // --- RIBBON CALCULATION ---
    const crossSectionArea = config.ribbonWidth * config.ribbonThickness;
    const perimeter = 2 * (config.ribbonWidth + config.ribbonThickness);
    
    // Effective Diameter for length = ID + Thickness
    const singleWrapLength = Math.PI * (config.innerDiameter + config.ribbonThickness);
    
    const coilLengthMm = config.wraps * singleWrapLength;
    totalLengthMm = coilLengthMm + config.legLength;
    
    resistanceTotal = (resistivity * (totalLengthMm / 1000)) / crossSectionArea;
    totalSurfaceAreaMm2 = perimeter * coilLengthMm;

  } else {
    // --- ROUND, TWISTED, CLAPTON, ALIEN ---
    
    const coreMm = getDia(config.isAwg, config.wireSize);
    
    let numberOfCores = 1;
    let outerMm = 0;
    
    // Determine number of cores and outer wire size
    if (config.style === CoilStyle.FUSED_CLAPTON || config.style === CoilStyle.ALIEN) {
        numberOfCores = config.cores;
        outerMm = getDia(true, config.outerSize);
    } else if (config.style === CoilStyle.CLAPTON) {
        numberOfCores = 1;
        outerMm = getDia(true, config.outerSize);
    } else if (config.style === CoilStyle.TWISTED) {
        numberOfCores = 2; // Assume standard 2-strand twist
    } else {
        // ROUND
        numberOfCores = 1;
    }

    // Resistance Calculation
    const coreCrossSection = Math.PI * Math.pow(coreMm / 2, 2) * numberOfCores;
    
    // Effective thickness for Wrap Length calculation (Neutral Axis)
    let effectiveThickness = coreMm;
    
    if (config.style === CoilStyle.CLAPTON || config.style === CoilStyle.FUSED_CLAPTON || config.style === CoilStyle.ALIEN) {
       effectiveThickness = coreMm + (2 * outerMm); 
    } else if (config.style === CoilStyle.TWISTED) {
       effectiveThickness = coreMm * 2; 
    }

    const singleWrapLength = Math.PI * (config.innerDiameter + effectiveThickness);
    const coilLengthMm = config.wraps * singleWrapLength;
    totalLengthMm = coilLengthMm + config.legLength;

    // Apply Resistance & Length Modifiers
    if (config.style === CoilStyle.TWISTED) {
       // Twisted wire has a longer path due to twist pitch. 
       // Approx 1.2x length factor for resistance calculation relative to straight parallel
       const twistFactor = 1.2; 
       // R = (rho * L) / A.  
       resistanceTotal = (resistivity * (totalLengthMm * twistFactor / 1000)) / coreCrossSection;
    } else {
       // For Claptons/Aliens, we ignore wrap resistance, calculate based on parallel cores
       resistanceTotal = (resistivity * (totalLengthMm / 1000)) / coreCrossSection;
    }

    // Surface Area (Heat Flux) - HIGH PRECISION UPDATE
    if (config.style === CoilStyle.ROUND) {
      totalSurfaceAreaMm2 = (Math.PI * coreMm) * coilLengthMm;
    } else if (config.style === CoilStyle.TWISTED) {
       // Twisted: 2 strands spiral. 
       // Surface Area roughly follows the twisted length (1.2x) of 2 strands.
       const twistFactor = 1.2;
       totalSurfaceAreaMm2 = (Math.PI * coreMm) * (coilLengthMm * twistFactor) * numberOfCores;
    } else {
      // COMPLEX (Clapton, Fused, Alien)
      // The surface area is dominated by the wrap wire.
      // We calculate the length of the wrap wire needed to cover the coil length.

      // 1. Perimeter of the path the wrap wire takes (at its neutral axis)
      //    Single Core: Circle circumference = PI * (d_core + d_wrap)
      //    Multi Core (Parallel): Stadium shape = 2 straight sections + 2 semi-circles
      
      const flatSectionLength = (numberOfCores - 1) * coreMm; // Top and bottom straights between outer cores
      
      // The curved parts form a full circle of diameter (core + wrap)
      const curvedSectionPerimeter = Math.PI * (coreMm + outerMm); 
      
      const singleTurnPathLength = (2 * flatSectionLength) + curvedSectionPerimeter;

      // 2. Number of wraps per mm of coil length (assuming tight spacing)
      // Wraps = Length / diameter_of_wrap_wire
      // Note: For Alien, the wavy wire effectively covers a similar area to Fused, 
      // though geometry is more complex. We use the Fused model as the standard "Textured" approximation.
      const wrapsPerMm = 1 / outerMm;

      // 3. Total length of the outer wrap wire
      const totalWrapWireLength = coilLengthMm * wrapsPerMm * singleTurnPathLength;

      // 4. Surface area of the wrap wire itself
      // We treat the wrap wire as a cylinder: SA = Length * PI * Diameter
      const wrapWireSurfaceArea = totalWrapWireLength * (Math.PI * outerMm);

      // Simplifies mathematically to: coilLength * PI * singleTurnPathLength
      totalSurfaceAreaMm2 = wrapWireSurfaceArea;
    }
  }

  // --- FINAL ADJUSTMENTS ---

  // Dual Coil halves resistance, doubles surface area
  let finalResistance = config.setup === 'dual' ? resistanceTotal / 2 : resistanceTotal;
  let finalSurfaceArea = config.setup === 'dual' ? totalSurfaceAreaMm2 * 2 : totalSurfaceAreaMm2;

  // Heat Flux
  const heatFlux = (testWattage * 1000) / finalSurfaceArea;

  return {
    resistance: finalResistance,
    surfaceArea: finalSurfaceArea,
    wireLength: totalLengthMm,
    currentHeatFlux: heatFlux
  };
};

export const getHeatFluxColor = (flux: number): string => {
  if (flux < 120) return 'text-sky-500';
  if (flux < 200) return 'text-green-600';
  if (flux < 280) return 'text-yellow-500';
  if (flux < 350) return 'text-orange-500';
  return 'text-red-600';
};

export const getHeatFluxLabel = (flux: number): string => {
  if (flux < 120) return 'Freddo';
  if (flux < 200) return 'Fresco';
  if (flux < 280) return 'Ideale';
  if (flux < 350) return 'Caldo';
  return 'Bollente';
};