import { MaterialType } from "./types";

// Resistivity in Ohm * mm^2 / m
export const RESISTIVITY_MAP: Record<MaterialType, number> = {
  [MaterialType.KANTHAL_A1]: 1.45,
  [MaterialType.NI80]: 1.09,
  [MaterialType.SS316L]: 0.75,
  [MaterialType.TI]: 0.48,
  [MaterialType.NI200]: 0.096,
};

export const COMMON_DIAMETERS = [1.5, 1.75, 2.0, 2.25, 2.5, 2.75, 3.0, 3.25, 3.5, 3.75, 4.0, 4.25, 4.5];

// Common Core wires (AWG)
export const COMMON_AWG = [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];

// Common Core wires (MM) for button grid
export const COMMON_MM_WIRES = [0.20, 0.25, 0.28, 0.30, 0.32, 0.35, 0.40, 0.45, 0.50, 0.55, 0.60, 0.65, 0.70, 0.80];

// Thinner wires for Clapton wraps
export const OUTER_AWG = [30, 32, 34, 36, 38, 40];

// Ribbon dimensions
export const RIBBON_WIDTHS = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];
export const RIBBON_THICKNESSES = [0.1]; // Standard flat wire thickness is usually 0.1mm, can allow edit if needed