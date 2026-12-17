/**
 * Font registry — the ONLY place fonts enter the system.
 *
 * scripts/validate-plan.mjs parses the `registry` keys out of this file, so the
 * planner's allow-list can never drift from what the bundle can actually load.
 *
 * Fonts are loaded at module scope with a tight weight list and the latin subset.
 * loadFont() wraps delayRender(), so Remotion will not capture a frame until the
 * woff2 has arrived — no silent Times New Roman fallback.
 */

import { loadFont as archivoBlack } from '@remotion/google-fonts/ArchivoBlack';
import { loadFont as ibmPlexSans } from '@remotion/google-fonts/IBMPlexSans';
import { loadFont as ibmPlexMono } from '@remotion/google-fonts/IBMPlexMono';
import { loadFont as abrilFatface } from '@remotion/google-fonts/AbrilFatface';
import { loadFont as lato } from '@remotion/google-fonts/Lato';
import { loadFont as fredoka } from '@remotion/google-fonts/Fredoka';
import { loadFont as spaceGrotesk } from '@remotion/google-fonts/SpaceGrotesk';
import { loadFont as spaceMono } from '@remotion/google-fonts/SpaceMono';
import { loadFont as cormorantGaramond } from '@remotion/google-fonts/CormorantGaramond';
import { loadFont as robotoSlab } from '@remotion/google-fonts/RobotoSlab';
import { loadFont as inter } from '@remotion/google-fonts/Inter';
import { loadFont as syne } from '@remotion/google-fonts/Syne';
import { loadFont as newsreader } from '@remotion/google-fonts/Newsreader';
import { loadFont as publicSans } from '@remotion/google-fonts/PublicSans';
import { loadFont as anton } from '@remotion/google-fonts/Anton';
import { loadFont as chivo } from '@remotion/google-fonts/Chivo';
import { loadFont as familjenGrotesk } from '@remotion/google-fonts/FamiljenGrotesk';
import { loadFont as instrumentSerif } from '@remotion/google-fonts/InstrumentSerif';
import { loadFont as poppins } from '@remotion/google-fonts/Poppins';

// non-latin, resolved lazily — see `deferred` below
import { loadFont as notoSans } from '@remotion/google-fonts/NotoSans';
import { loadFont as notoSerif } from '@remotion/google-fonts/NotoSerif';
import { loadFont as notoSansDevanagari } from '@remotion/google-fonts/NotoSansDevanagari';
import { loadFont as plexDevanagari } from '@remotion/google-fonts/IBMPlexSansDevanagari';
import { loadFont as plexArabic } from '@remotion/google-fonts/IBMPlexSansArabic';
import { loadFont as cairo } from '@remotion/google-fonts/Cairo';
import { loadFont as heebo } from '@remotion/google-fonts/Heebo';
import { loadFont as notoSansHebrew } from '@remotion/google-fonts/NotoSansHebrew';
import { loadFont as notoSansThai } from '@remotion/google-fonts/NotoSansThai';
import { loadFont as notoSansJP } from '@remotion/google-fonts/NotoSansJP';
import { loadFont as notoSansSC } from '@remotion/google-fonts/NotoSansSC';
import { loadFont as notoSansKR } from '@remotion/google-fonts/NotoSansKR';

/** key -> resolved CSS font-family string (family name ONLY, never a font shorthand). */
export const registry: Record<string, string> = {
  'Archivo Black': archivoBlack('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily,
  'IBM Plex Sans': ibmPlexSans('normal', { weights: ['400', '600'], subsets: ['latin'] }).fontFamily,
  'IBM Plex Mono': ibmPlexMono('normal', { weights: ['500'], subsets: ['latin'] }).fontFamily,
  'Abril Fatface': abrilFatface('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily,
  Lato: lato('normal', { weights: ['400', '700', '900'], subsets: ['latin'] }).fontFamily,
  Fredoka: fredoka('normal', { weights: ['500', '600'], subsets: ['latin'] }).fontFamily,
  'Space Grotesk': spaceGrotesk('normal', { weights: ['400', '600'], subsets: ['latin'] }).fontFamily,
  'Space Mono': spaceMono('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily,
  'Cormorant Garamond': cormorantGaramond('normal', { weights: ['600', '700'], subsets: ['latin'] }).fontFamily,
  'Roboto Slab': robotoSlab('normal', { weights: ['700'], subsets: ['latin'] }).fontFamily,
  Inter: inter('normal', { weights: ['400', '600'], subsets: ['latin'] }).fontFamily,
  Syne: syne('normal', { weights: ['700', '800'], subsets: ['latin'] }).fontFamily,
  Newsreader: newsreader('normal', { weights: ['500', '700'], subsets: ['latin'] }).fontFamily,
  'Public Sans': publicSans('normal', { weights: ['400', '600'], subsets: ['latin'] }).fontFamily,
  Anton: anton('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily,
  Chivo: chivo('normal', { weights: ['400', '700'], subsets: ['latin'] }).fontFamily,
  'Familjen Grotesk': familjenGrotesk('normal', { weights: ['400', '700'], subsets: ['latin'] }).fontFamily,
  'Instrument Serif': instrumentSerif('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily,
  Poppins: poppins('normal', { weights: ['400', '600', '700'], subsets: ['latin'] }).fontFamily,
};

/**
 * Non-latin faces, loaded on demand.
 *
 * These are in a second map for one reason: a CJK weight is several megabytes,
 * and loading nine of them at module scope would tax every latin render for
 * nothing. They resolve the first time a theme actually asks for them, and
 * loadFont still wraps delayRender, so the frame waits for the file exactly as
 * it does for the latin faces.
 *
 * scripts/validate-plan.mjs parses BOTH maps, so either is a legal font key.
 */
export const deferred: Record<string, () => string> = {
  'Noto Sans': () =>
    notoSans('normal', { weights: ['400', '700'], subsets: ['latin', 'cyrillic', 'greek'] }).fontFamily,
  'Noto Serif': () =>
    notoSerif('normal', { weights: ['400', '700'], subsets: ['latin', 'cyrillic', 'greek'] }).fontFamily,
  'Noto Sans Devanagari': () =>
    notoSansDevanagari('normal', { weights: ['400', '600', '700'], subsets: ['devanagari', 'latin'] }).fontFamily,
  'IBM Plex Sans Devanagari': () =>
    plexDevanagari('normal', { weights: ['400', '600', '700'], subsets: ['devanagari', 'latin'] }).fontFamily,
  'IBM Plex Sans Arabic': () =>
    plexArabic('normal', { weights: ['400', '600', '700'], subsets: ['arabic', 'latin'] }).fontFamily,
  Cairo: () => cairo('normal', { weights: ['400', '700', '900'], subsets: ['arabic', 'latin'] }).fontFamily,
  Heebo: () => heebo('normal', { weights: ['400', '700', '900'], subsets: ['hebrew', 'latin'] }).fontFamily,
  'Noto Sans Hebrew': () =>
    notoSansHebrew('normal', { weights: ['400', '700'], subsets: ['hebrew', 'latin'] }).fontFamily,
  'Noto Sans Thai': () =>
    notoSansThai('normal', { weights: ['400', '700'], subsets: ['thai', 'latin'] }).fontFamily,
  'Noto Sans JP': () => notoSansJP('normal', { weights: ['400', '700'], subsets: ['latin'] }).fontFamily,
  'Noto Sans SC': () => notoSansSC('normal', { weights: ['400', '700'], subsets: ['latin'] }).fontFamily,
  'Noto Sans KR': () => notoSansKR('normal', { weights: ['400', '700'], subsets: ['latin'] }).fontFamily,
};

/** Which writing systems each key can actually set. Latin is implied for all. */
export const scriptsOf: Record<string, string[]> = {
  'Noto Sans': ['latin', 'cyrillic', 'greek'],
  'Noto Serif': ['latin', 'cyrillic', 'greek'],
  'Noto Sans Devanagari': ['devanagari', 'latin'],
  'IBM Plex Sans Devanagari': ['devanagari'],
  'IBM Plex Sans Arabic': ['arabic'],
  Cairo: ['arabic'],
  Heebo: ['hebrew'],
  'Noto Sans Hebrew': ['hebrew'],
  'Noto Sans Thai': ['thai'],
  'Noto Sans JP': ['japanese'],
  'Noto Sans SC': ['chinese'],
  'Noto Sans KR': ['korean'],
};

const resolvedDeferred = new Map<string, string>();

/**
 * Resolve a registry key to a CSS font-family value.
 * Throws loudly rather than falling back — a wrong font is a design failure.
 */
export const fontFamily = (key: string): string => {
  const resolved = registry[key];
  if (resolved) return resolved;

  const load = deferred[key];
  if (load) {
    if (!resolvedDeferred.has(key)) resolvedDeferred.set(key, load());
    return resolvedDeferred.get(key) as string;
  }

  throw new Error(
    `Font "${key}" is not in the registry. Available: ${[
      ...Object.keys(registry),
      ...Object.keys(deferred),
    ].join(', ')}`
  );
};
