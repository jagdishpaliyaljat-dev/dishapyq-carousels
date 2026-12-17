/**
 * The six archetypes. Each is a complete visual identity: semantic palette,
 * type trio, shape-motif vocabulary, Cut axis, texture.
 *
 * Palettes are contrast-verified — see design-system/DESIGN-LANGUAGE.md and the
 * `contrast` block in scripts/validate-plan.mjs, which re-checks every pair.
 */

import { Archetype, ArchetypeKey } from '../types';

export const archetypes: Record<ArchetypeKey, Archetype> = {
  instrument: {
    key: 'instrument',
    name: 'Instrument',
    tone: ['technical', 'precise', 'engineering', 'data', 'developer', 'infrastructure'],
    palette: {
      field: '#0E1524',
      fieldInk: '#EEE8DA',
      block: '#EEE8DA',
      blockInk: '#0E1524',
      accent: '#FF5A1F',
      accentInk: '#0E1524',
      quiet: '#7C93AD',
    },
    fonts: {
      display: { family: 'Archivo Black', weight: 400 },
      body: { family: 'IBM Plex Sans', weight: 400 },
      utility: { family: 'IBM Plex Mono', weight: 500 },
    },
    motif: 'ticks',
    cut: 'vertical',
    texture: 'dots',
    emphasis: '#FF5A1F',
    emphasisStyle: 'tint',
    cutRatio: 0.62,
    radius: 0,
    stroke: 3,
  },

  broadside: {
    key: 'broadside',
    name: 'Broadside',
    tone: ['editorial', 'bold', 'opinionated', 'thought-leadership', 'cultural', 'manifesto'],
    palette: {
      field: '#F4F1E8',
      fieldInk: '#141110',
      block: '#7A1F2B',
      blockInk: '#F4F1E8',
      accent: '#D98E24',
      accentInk: '#141110',
      quiet: '#6B635A',
    },
    fonts: {
      display: { family: 'Abril Fatface', weight: 400 },
      body: { family: 'Lato', weight: 400 },
      utility: { family: 'Lato', weight: 700 },
    },
    motif: 'rules',
    cut: 'horizontal',
    texture: 'none',
    emphasis: '#7A1F2B',
    emphasisStyle: 'tint',
    cutRatio: 0.38,
    radius: 0,
    stroke: 12,
  },

  riso: {
    key: 'riso',
    name: 'Riso',
    tone: ['playful', 'bold', 'creative', 'community', 'irreverent', 'youth'],
    palette: {
      field: '#FBF6EC',
      fieldInk: '#33124A',
      block: '#2540E8',
      blockInk: '#FBF6EC',
      accent: '#FF4A45',
      accentInk: '#33124A',
      quiet: '#6E5A86',
    },
    fonts: {
      display: { family: 'Fredoka', weight: 600 },
      body: { family: 'Space Grotesk', weight: 400 },
      utility: { family: 'Space Mono', weight: 400 },
    },
    motif: 'blobs',
    cut: 'diagonal',
    texture: 'grain',
    blendOverlaps: true,
    emphasis: '#2540E8',
    emphasisStyle: 'marker',
    cutRatio: 0.55,
    radius: 999,
    stroke: 4,
  },

  terrace: {
    key: 'terrace',
    name: 'Terrace',
    tone: ['warm', 'lifestyle', 'wellness', 'craft', 'hospitality', 'human'],
    palette: {
      field: '#F6F0E2',
      fieldInk: '#2E3623',
      block: '#38412C',
      blockInk: '#F6F0E2',
      accent: '#EE9F58',
      accentInk: '#3A2412',
      quiet: '#7C7A5E',
    },
    fonts: {
      display: { family: 'Cormorant Garamond', weight: 700 },
      body: { family: 'Lato', weight: 400 },
      utility: { family: 'Lato', weight: 700 },
    },
    motif: 'arcs',
    cut: 'arc',
    texture: 'none',
    emphasis: '#9E4526',
    emphasisStyle: 'tint',
    cutRatio: 0.5,
    radius: 999,
    stroke: 3,
  },

  blueprint: {
    key: 'blueprint',
    name: 'Blueprint',
    tone: ['corporate', 'authority', 'enterprise', 'consulting', 'finance', 'systematic'],
    palette: {
      field: '#122239',
      fieldInk: '#FFFFFF',
      block: '#FFFFFF',
      blockInk: '#122239',
      accent: '#4FA3D1',
      accentInk: '#0A1626',
      quiet: '#8FA6BD',
    },
    fonts: {
      display: { family: 'Roboto Slab', weight: 700 },
      body: { family: 'Inter', weight: 400 },
      utility: { family: 'IBM Plex Mono', weight: 500 },
    },
    motif: 'hairline',
    cut: 'vertical',
    texture: 'grid',
    emphasis: '#4FA3D1',
    emphasisStyle: 'tint',
    cutRatio: 0.58,
    radius: 2,
    stroke: 2,
  },

  aperture: {
    key: 'aperture',
    name: 'Aperture',
    tone: ['minimal', 'calm', 'design', 'premium', 'quiet', 'architectural'],
    palette: {
      field: '#E9E7E1',
      fieldInk: '#26262A',
      block: '#26262A',
      blockInk: '#E9E7E1',
      accent: '#C6D92E',
      accentInk: '#1E2205',
      quiet: '#6E6E68',
    },
    fonts: {
      display: { family: 'Syne', weight: 800 },
      body: { family: 'Inter', weight: 400 },
      utility: { family: 'Inter', weight: 600 },
    },
    motif: 'registration',
    cut: 'aperture',
    texture: 'none',
    emphasis: '#26262A',
    emphasisStyle: 'marker',
    cutRatio: 0.46,
    radius: 999,
    stroke: 2,
  },

  clinic: {
    key: 'clinic',
    name: 'Clinic',
    tone: ['health', 'science', 'evidence', 'medical', 'research', 'careful'],
    palette: {
      field: '#EEF3F3',
      fieldInk: '#10262B',
      block: '#0E3B45',
      blockInk: '#EEF3F3',
      accent: '#E0A83C',
      accentInk: '#231604',
      quiet: '#5B7A80',
    },
    fonts: {
      display: { family: 'Newsreader', weight: 700 },
      body: { family: 'Public Sans', weight: 400 },
      utility: { family: 'Public Sans', weight: 600 },
    },
    motif: 'waves',
    cut: 'horizontal',
    texture: 'none',
    emphasis: '#0E3B45',
    emphasisStyle: 'tint',
    cutRatio: 0.44,
    radius: 4,
    stroke: 3,
  },

  track: {
    key: 'track',
    name: 'Track',
    tone: ['sport', 'training', 'performance', 'endurance', 'competitive', 'physical'],
    palette: {
      field: '#AE3527',
      fieldInk: '#FFF4EC',
      block: '#F5EFE6',
      blockInk: '#1F1613',
      accent: '#F2C230',
      accentInk: '#1F1613',
      quiet: '#F2CEC4',
    },
    fonts: {
      display: { family: 'Anton', weight: 400 },
      body: { family: 'Chivo', weight: 400 },
      utility: { family: 'Chivo', weight: 700 },
    },
    motif: 'lanes',
    cut: 'diagonal',
    texture: 'none',
    emphasis: '#F2C230',
    emphasisStyle: 'marker',
    cutRatio: 0.6,
    radius: 0,
    stroke: 8,
  },

  atlas: {
    key: 'atlas',
    name: 'Atlas',
    tone: ['data', 'journalism', 'climate', 'civic', 'analysis', 'reporting'],
    palette: {
      field: '#FAF8F3',
      fieldInk: '#191C1A',
      block: '#1E4033',
      blockInk: '#FAF8F3',
      accent: '#DE5B2C',
      accentInk: '#1A0A03',
      quiet: '#6A7169',
    },
    fonts: {
      display: { family: 'Familjen Grotesk', weight: 700 },
      body: { family: 'Public Sans', weight: 400 },
      utility: { family: 'IBM Plex Mono', weight: 500 },
    },
    motif: 'waves',
    cut: 'horizontal',
    texture: 'grid',
    emphasis: '#B8431D',
    emphasisStyle: 'tint',
    cutRatio: 0.52,
    radius: 0,
    stroke: 2,
  },

  gallery: {
    key: 'gallery',
    name: 'Gallery',
    tone: ['arts', 'culture', 'exhibition', 'curatorial', 'literary', 'formal'],
    palette: {
      field: '#1B191C',
      fieldInk: '#F1EBE1',
      block: '#F1EBE1',
      blockInk: '#1B191C',
      accent: '#C9A227',
      accentInk: '#1B1503',
      quiet: '#96908A',
    },
    fonts: {
      display: { family: 'Instrument Serif', weight: 400 },
      body: { family: 'Inter', weight: 400 },
      utility: { family: 'Inter', weight: 600 },
    },
    motif: 'stack',
    cut: 'aperture',
    texture: 'none',
    emphasis: '#C9A227',
    emphasisStyle: 'tint',
    cutRatio: 0.5,
    radius: 0,
    stroke: 1,
  },
};

export const getArchetype = (key: ArchetypeKey) => {
  const a = archetypes[key];
  if (!a) {
    throw new Error(
      `Unknown archetype "${key}". Available: ${Object.keys(archetypes).join(', ')}`
    );
  }
  return a;
};
