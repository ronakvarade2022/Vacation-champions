// Genuine Musical Singing-Style Rhyme Synthesizer Engine for MyStudyZone KG
// Uses pure Web Audio API (AudioContext / webkitAudioContext) to synthesize warm
// formant-filtered singing lead melodies, marimba-style chord accompaniment, and gentle
// nursery rhythm percussion — synced line-by-line with optional lyric voice cues.
// Works reliably offline and across Desktop, Mobile, Tablet, and Smart TV browsers.

import { speechService } from './speechService';
import { globalAudioCoordinator } from './globalAudioCoordinator';

export type KgRhymePlayMode = 'sing_along' | 'musical_lead' | 'karaoke';
export type KgSingingStatus = 'idle' | 'playing' | 'paused' | 'stopped' | 'completed';

export interface KgSingingNote {
  midi: number; // MIDI note number (60 = C4, 0 = rest)
  beats: number; // Note duration in beats
  accent?: boolean; // Optional clap/accent hit
}

export interface KgSingingArrangement {
  bpm: number;
  timeSignature: 3 | 4;
  swing?: number;
  percussionStyle: 'gentle_chime' | 'playful_march' | 'gallop' | 'lullaby';
  lines: KgSingingNote[][];
  chords: number[][]; // MIDI root triads cycled per line
}

export interface KgSingingPlayRequest {
  rhymeId: string;
  melodyPresetId?: string;
  lang: 'en-IN' | 'hi-IN' | 'mr-IN';
  lines: string[];
  bpm?: number;
  rateMultiplier?: number;
  mode: KgRhymePlayMode;
  canSpeakLyrics: boolean;
  startLineIndex?: number;
  onLineChange?: (lineIdx: number) => void;
  onBeatTick?: (beatIdx: number) => void;
  onStateChange?: (state: KgSingingStatus) => void;
  onComplete?: (completedNaturally: boolean) => void;
  onError?: (reason: string) => void;
}

// Helper note constructors for crisp musical readability
const n = (midi: number, beats = 1, accent = false): KgSingingNote => ({
  midi,
  beats,
  accent,
});
const r = (beats = 0.5): KgSingingNote => ({ midi: 0, beats });

// Standard MIDI pitch constants (C4 = 60)
const C4 = 60,
  D4 = 62,
  E4 = 64,
  F4 = 65,
  G4 = 67,
  A4 = 69,
  Bb4 = 70,
  B4 = 71,
  C5 = 72,
  D5 = 74,
  E5 = 76,
  F5 = 77,
  G5 = 79;

// Diatonic triads in C major (kid-friendly warm register)
const CHORD_C = [48, 52, 55];
const CHORD_F = [53, 57, 60];
const CHORD_G = [55, 59, 62];
const CHORD_AM = [57, 60, 64];
const CHORD_DM = [50, 53, 57];

// Curated authentic melodies mapped by rhyme ID & melodyPresetId
const CURATED_ARRANGEMENTS: Record<string, KgSingingArrangement> = {
  // 1. Twinkle, Twinkle, Little Star
  twinkle_star: {
    bpm: 96,
    timeSignature: 4,
    percussionStyle: 'lullaby',
    chords: [CHORD_C, CHORD_F, CHORD_C, CHORD_G],
    lines: [
      [n(C4), n(C4), n(G4), n(G4), n(A4), n(A4), n(G4, 2)],
      [n(F4), n(F4), n(E4), n(E4), n(D4), n(D4), n(C4, 2)],
      [n(G4), n(G4), n(F4), n(F4), n(E4), n(E4), n(D4, 2)],
      [n(G4), n(G4), n(F4), n(F4), n(E4), n(E4), n(C4, 2)],
    ],
  },

  // 2. Baa, Baa, Black Sheep
  twinkle_baa: {
    bpm: 102,
    timeSignature: 4,
    percussionStyle: 'gentle_chime',
    chords: [CHORD_C, CHORD_F, CHORD_C, CHORD_G],
    lines: [
      [n(C4), n(C4), n(G4), n(G4), n(A4, 0.5), n(B4, 0.5), n(C5, 0.5), n(A4, 0.5), n(G4, 2)],
      [n(F4), n(F4), n(E4), n(E4), n(D4), n(D4), n(C4, 2)],
      [n(G4), n(G4, 0.5), n(G4, 0.5), n(F4), n(F4), n(E4), n(E4, 0.5), n(E4, 0.5), n(D4, 2)],
      [n(G4, 0.5), n(G4, 0.5), n(G4, 0.5), n(G4, 0.5), n(F4), n(F4), n(E4), n(D4), n(C4, 2)],
    ],
  },

  // 3. Rain, Rain, Go Away
  rain_rain: {
    bpm: 108,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_AM, CHORD_F, CHORD_G],
    lines: [
      [n(G4, 1), n(E4, 1), n(G4, 0.5), n(G4, 0.5), n(E4, 2)],
      [n(G4, 0.5), n(G4, 0.5), n(E4, 1), n(A4, 1), n(G4, 0.5), n(G4, 0.5), n(E4, 2)],
      [n(F4, 0.5), n(F4, 0.5), n(D4, 1), n(F4, 0.5), n(F4, 0.5), n(D4, 2)],
      [n(G4, 1), n(E4, 1), n(D4, 0.5), n(E4, 0.5), n(C4, 2)],
    ],
  },

  // 4. Wheels on the Bus
  wheels_bus: {
    bpm: 112,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_G, CHORD_C, CHORD_F, CHORD_G, CHORD_C],
    lines: [
      [n(C4, 0.5), n(F4, 1), n(F4, 0.5), n(F4, 0.5), n(F4, 0.5), n(A4, 1), n(C5, 1), n(A4, 1), n(F4, 1.5)],
      [n(G4, 1), n(E4, 1), n(C4, 1.5), n(C5, 1), n(A4, 1), n(F4, 1.5)],
      [n(C4, 0.5), n(F4, 1), n(F4, 0.5), n(F4, 0.5), n(F4, 0.5), n(A4, 1, true), n(C5, 1, true), n(A4, 1, true), n(F4, 1.5)],
      [n(G4, 1), n(C4, 1), n(C4, 1), n(F4, 2)],
      [n(C4, 0.5), n(F4, 1), n(F4, 0.5), n(F4, 0.5), n(F4, 0.5), n(A4, 1), n(C5, 1), n(A4, 1), n(F4, 1.5)],
      [n(G4, 0.5), n(G4, 0.5), n(A4, 0.5), n(G4, 0.5), n(F4, 2)],
    ],
  },

  // 5. Itsy Bitsy Spider
  itsy_bitsy: {
    bpm: 108,
    timeSignature: 4,
    percussionStyle: 'gentle_chime',
    chords: [CHORD_C, CHORD_G, CHORD_C, CHORD_F],
    lines: [
      [n(G4, 0.5), n(C5, 0.75), n(C5, 0.5), n(C5, 0.75), n(D5, 0.5), n(E5, 1.25), n(E5, 0.5), n(E5, 0.75), n(D5, 0.5), n(C5, 0.5), n(D5, 0.5), n(E5, 0.5), n(C5, 1.5)],
      [n(E5, 1), n(E5, 0.5), n(F5, 0.5), n(G5, 1.5), n(G5, 0.5), n(F5, 0.5), n(E5, 0.5), n(F5, 0.5), n(G5, 0.5), n(E5, 1.5)],
      [n(C5, 1), n(C5, 0.5), n(D5, 0.5), n(E5, 1.5), n(E5, 0.5), n(D5, 0.5), n(C5, 0.5), n(D5, 0.5), n(E5, 0.5), n(C5, 1.5)],
      [n(G4, 0.5), n(G4, 0.5), n(C5, 0.75), n(C5, 0.5), n(D5, 0.5), n(E5, 1), n(D5, 0.5), n(C5, 0.5), n(D5, 0.5), n(E5, 0.5), n(C5, 2)],
    ],
  },

  // 6. If You're Happy and You Know It
  happy_know_it: {
    bpm: 118,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_G, CHORD_F, CHORD_C],
    lines: [
      [n(C4, 0.5), n(C4, 0.5), n(F4, 0.75), n(F4, 0.5), n(F4, 0.5), n(F4, 0.5), n(F4, 0.5), n(E4, 0.5), n(F4, 0.5), n(G4, 1.25), r(0.35), n(C5, 0.4, true), n(C5, 0.6, true)],
      [n(C4, 0.5), n(C4, 0.5), n(G4, 0.75), n(G4, 0.5), n(G4, 0.5), n(G4, 0.5), n(G4, 0.5), n(F4, 0.5), n(G4, 0.5), n(A4, 1.25), r(0.35), n(C5, 0.4, true), n(C5, 0.6, true)],
      [n(A4, 0.5), n(A4, 0.5), n(Bb4, 0.75), n(Bb4, 0.5), n(Bb4, 0.5), n(D4, 0.5), n(D4, 0.5), n(Bb4, 0.5), n(A4, 0.5), n(G4, 0.75), n(A4, 0.5), n(G4, 0.5), n(F4, 1.25)],
      [n(E4, 0.5), n(E4, 0.5), n(G4, 0.75), n(G4, 0.5), n(G4, 0.5), n(F4, 0.5), n(E4, 0.5), n(D4, 0.5), n(E4, 0.5), n(F4, 1.5, true)],
    ],
  },

  // 7. Row, Row, Row Your Boat
  row_boat: {
    bpm: 104,
    timeSignature: 3,
    percussionStyle: 'lullaby',
    chords: [CHORD_C, CHORD_C, CHORD_G, CHORD_C],
    lines: [
      [n(C4, 1.5), n(C4, 1.5), n(C4, 1), n(D4, 0.5), n(E4, 1.5)],
      [n(E4, 1), n(D4, 0.5), n(E4, 1), n(F4, 0.5), n(G4, 2.5)],
      [n(C5, 0.5), n(C5, 0.5), n(C5, 0.5), n(G4, 0.5), n(G4, 0.5), n(G4, 0.5), n(E4, 0.5), n(E4, 0.5), n(E4, 0.5), n(C4, 0.5), n(C4, 0.5), n(C4, 0.5)],
      [n(G4, 1), n(F4, 0.5), n(E4, 1), n(D4, 0.5), n(C4, 2.5)],
    ],
  },

  // 8. Machhli Jal Ki Rani Hai (Beloved Hindi Nursery Melody)
  machhli_jal: {
    bpm: 108,
    timeSignature: 4,
    percussionStyle: 'gentle_chime',
    chords: [CHORD_C, CHORD_F, CHORD_G, CHORD_C],
    lines: [
      [n(G4, 0.75), n(G4, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 1), n(G4, 1), n(E4, 1.5)],
      [n(G4, 0.75), n(G4, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 1), n(D4, 1), n(C4, 1.5)],
      [n(C4, 0.75), n(D4, 0.75), n(E4, 0.75), n(G4, 0.75), n(A4, 1), n(G4, 1), n(E4, 1.5)],
      [n(G4, 0.75), n(F4, 0.75), n(E4, 0.75), n(D4, 0.75), n(E4, 1), n(D4, 1), n(C4, 1.75)],
    ],
  },

  // 9. Chanda Mama Door Ke (Warm Lullaby Sway in Bhupali Pentatonic)
  chanda_mama: {
    bpm: 98,
    timeSignature: 4,
    percussionStyle: 'lullaby',
    chords: [CHORD_C, CHORD_AM, CHORD_F, CHORD_C],
    lines: [
      [n(E4, 1), n(G4, 0.75), n(A4, 0.75), n(G4, 1), n(E4, 0.75), n(D4, 0.75), n(C4, 1.5)],
      [n(D4, 0.75), n(E4, 0.75), n(G4, 1), n(A4, 1), n(G4, 0.75), n(E4, 0.75), n(D4, 1.5)],
      [n(G4, 0.75), n(A4, 0.75), n(C5, 1), n(A4, 1), n(G4, 0.75), n(E4, 0.75), n(G4, 1.5)],
      [n(A4, 0.75), n(G4, 0.75), n(E4, 1), n(D4, 0.75), n(E4, 0.75), n(C4, 2)],
    ],
  },

  // 10. Ye Re Ye Re Pavsa (Joyful Marathi Rain Dance)
  ye_re_pavsa: {
    bpm: 112,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_G, CHORD_F, CHORD_C],
    lines: [
      [n(G4, 0.75), n(E4, 0.75), n(G4, 0.75), n(E4, 0.75), n(G4, 0.75), n(A4, 0.75), n(G4, 1.5)],
      [n(E4, 0.75), n(G4, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 0.75), n(D4, 0.75), n(C4, 1.5)],
      [n(C4, 0.75), n(D4, 0.75), n(E4, 0.75), n(G4, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 1.5)],
      [n(G4, 0.75), n(A4, 0.75), n(C5, 1), n(A4, 0.75), n(G4, 0.75), n(C4, 2)],
    ],
  },

  // 11. Lakdi Ki Kathi (Galloping Horse Beat!)
  lakdi_kathi: {
    bpm: 120,
    timeSignature: 3,
    percussionStyle: 'gallop',
    chords: [CHORD_C, CHORD_F, CHORD_G, CHORD_C],
    lines: [
      [n(E4, 0.75), n(E4, 0.5), n(G4, 0.75), n(E4, 0.5), n(G4, 0.75), n(A4, 0.75), n(G4, 1.25)],
      [n(F4, 0.75), n(F4, 0.5), n(A4, 0.75), n(G4, 0.5), n(F4, 0.75), n(E4, 0.75), n(D4, 1.25)],
      [n(G4, 0.5, true), n(G4, 0.5), n(A4, 0.5), n(A4, 0.5), n(C5, 0.75, true), n(A4, 0.5), n(G4, 0.75), n(E4, 1.25)],
      [n(G4, 0.5, true), n(E4, 0.5), n(F4, 0.5), n(D4, 0.5), n(E4, 0.75), n(D4, 0.5), n(C4, 1.75)],
    ],
  },

  // 12. Nani Teri Morni Ko (Lively Marching Rhyme)
  nani_morni: {
    bpm: 116,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_G, CHORD_F, CHORD_C],
    lines: [
      [n(C4, 0.75), n(E4, 0.75), n(G4, 0.75), n(G4, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 1.5)],
      [n(D4, 0.75), n(F4, 0.75), n(A4, 0.75), n(G4, 0.75), n(F4, 0.75), n(E4, 0.75), n(D4, 1.5)],
      [n(G4, 0.75), n(A4, 0.75), n(C5, 0.75), n(C5, 0.75), n(B4, 0.75), n(A4, 0.75), n(G4, 1.5)],
      [n(A4, 0.75), n(G4, 0.75), n(F4, 0.75), n(E4, 0.75), n(D4, 0.75), n(E4, 0.75), n(C4, 1.75)],
    ],
  },

  // General Musical Nursery Templates (Indian Pentatonic & Cheerful Major)
  indian_pentatonic: {
    bpm: 108,
    timeSignature: 4,
    percussionStyle: 'gentle_chime',
    chords: [CHORD_C, CHORD_F, CHORD_AM, CHORD_G],
    lines: [
      [n(C4, 0.75), n(D4, 0.75), n(E4, 0.75), n(G4, 0.75), n(A4, 1), n(G4, 1), n(E4, 1.25)],
      [n(E4, 0.75), n(G4, 0.75), n(A4, 0.75), n(C5, 0.75), n(A4, 1), n(G4, 1), n(E4, 1.25)],
      [n(G4, 0.75), n(A4, 0.75), n(C5, 0.75), n(A4, 0.75), n(G4, 1), n(E4, 1), n(D4, 1.25)],
      [n(E4, 0.75), n(G4, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 0.75), n(D4, 0.75), n(C4, 1.75)],
    ],
  },

  joyful_major: {
    bpm: 110,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_F, CHORD_DM, CHORD_G],
    lines: [
      [n(E4, 0.75), n(F4, 0.75), n(G4, 1), n(C5, 1), n(A4, 0.75), n(G4, 0.75), n(E4, 1.25)],
      [n(F4, 0.75), n(G4, 0.75), n(A4, 1), n(G4, 1), n(F4, 0.75), n(E4, 0.75), n(D4, 1.25)],
      [n(G4, 0.75), n(E4, 0.75), n(C4, 1), n(E4, 1), n(G4, 0.75), n(A4, 0.75), n(G4, 1.25)],
      [n(A4, 0.75), n(G4, 0.75), n(F4, 0.75), n(E4, 0.75), n(D4, 0.75), n(E4, 0.75), n(C4, 1.75)],
    ],
  },

  // Phase 5 Academic-Year Rhyme Singing Arrangements (18 distinct melodies)
  johny_johny: {
    bpm: 108,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_G, CHORD_F, CHORD_C],
    lines: [
      [n(C4, 0.75), n(C4, 0.75), n(G4, 0.75), n(G4, 0.75), n(A4, 1), n(G4, 1.5)],
      [n(F4, 0.75), n(F4, 0.75), n(E4, 0.75), n(E4, 0.75), n(D4, 1), n(C4, 1.5)],
      [n(G4, 0.75), n(G4, 0.75), n(F4, 0.75), n(F4, 0.75), n(E4, 1), n(D4, 1.5)],
      [n(E4, 0.75), n(G4, 0.75), n(C5, 0.75), n(G4, 0.75), n(E4, 0.75), n(C4, 1.75)],
    ],
  },
  humpty_dumpty: {
    bpm: 112,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_F, CHORD_G, CHORD_C],
    lines: [
      [n(E4, 0.75), n(G4, 0.5), n(F4, 0.75), n(A4, 0.5), n(G4, 0.75), n(E4, 0.75), n(C4, 1.5)],
      [n(E4, 0.75), n(G4, 0.5), n(F4, 0.75), n(A4, 0.5), n(G4, 1), n(D4, 1.5)],
      [n(C5, 0.75), n(B4, 0.5), n(A4, 0.75), n(G4, 0.5), n(F4, 0.75), n(E4, 0.75), n(D4, 1.25)],
      [n(E4, 0.75), n(F4, 0.75), n(G4, 0.75), n(E4, 0.75), n(D4, 0.75), n(C4, 1.75)],
    ],
  },
  jack_jill: {
    bpm: 114,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_G, CHORD_F, CHORD_C],
    lines: [
      [n(G4, 0.75), n(E4, 0.75), n(G4, 0.75), n(E4, 0.75), n(G4, 0.75), n(A4, 0.75), n(G4, 1.25)],
      [n(F4, 0.75), n(D4, 0.75), n(F4, 0.75), n(D4, 0.75), n(F4, 1), n(E4, 1.25)],
      [n(E4, 0.75), n(G4, 0.75), n(C5, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 1.25)],
      [n(F4, 0.75), n(E4, 0.75), n(D4, 0.75), n(E4, 0.75), n(C4, 1.75)],
    ],
  },
  mary_lamb: {
    bpm: 108,
    timeSignature: 4,
    percussionStyle: 'gentle_chime',
    chords: [CHORD_C, CHORD_G, CHORD_C, CHORD_G],
    lines: [
      [n(E4, 1), n(D4, 1), n(C4, 1), n(D4, 1), n(E4, 1), n(E4, 1), n(E4, 1.5)],
      [n(D4, 1), n(D4, 1), n(D4, 1.5), n(E4, 1), n(G4, 1), n(G4, 1.5)],
      [n(E4, 1), n(D4, 1), n(C4, 1), n(D4, 1), n(E4, 1), n(E4, 1), n(E4, 1.5)],
      [n(E4, 0.75), n(D4, 0.75), n(D4, 0.75), n(E4, 0.75), n(D4, 0.75), n(C4, 2)],
    ],
  },
  old_macdonald: {
    bpm: 116,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_F, CHORD_C, CHORD_G],
    lines: [
      [n(C5, 0.75), n(C5, 0.75), n(C5, 0.75), n(G4, 0.75), n(A4, 0.75), n(A4, 0.75), n(G4, 1.5)],
      [n(E4, 0.75), n(E4, 0.75), n(D4, 0.75), n(D4, 0.75), n(C4, 1.75)],
      [n(G4, 0.5), n(C5, 0.75), n(C5, 0.75), n(C5, 0.75), n(G4, 0.75), n(A4, 0.75), n(A4, 0.75), n(G4, 1.25)],
      [n(E4, 0.75), n(E4, 0.75), n(D4, 0.75), n(D4, 0.75), n(C4, 2)],
    ],
  },
  london_bridge: {
    bpm: 114,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_G, CHORD_C, CHORD_G],
    lines: [
      [n(G4, 1), n(A4, 0.5), n(G4, 0.75), n(F4, 0.75), n(E4, 0.75), n(F4, 0.75), n(G4, 1.5)],
      [n(D4, 0.75), n(E4, 0.75), n(F4, 1.5), n(E4, 0.75), n(F4, 0.75), n(G4, 1.5)],
      [n(G4, 1), n(A4, 0.5), n(G4, 0.75), n(F4, 0.75), n(E4, 0.75), n(F4, 0.75), n(G4, 1.5)],
      [n(D4, 1.25), n(G4, 1.25), n(E4, 0.75), n(C4, 2)],
    ],
  },
  titli_rani: {
    bpm: 106,
    timeSignature: 4,
    percussionStyle: 'gentle_chime',
    chords: [CHORD_C, CHORD_F, CHORD_AM, CHORD_G],
    lines: [
      [n(E4, 0.75), n(G4, 0.75), n(A4, 1), n(G4, 0.75), n(E4, 0.75), n(D4, 1.25)],
      [n(D4, 0.75), n(E4, 0.75), n(G4, 1), n(A4, 0.75), n(C5, 0.75), n(A4, 1.25)],
      [n(G4, 0.75), n(A4, 0.75), n(C5, 1), n(A4, 0.75), n(G4, 0.75), n(E4, 1.25)],
      [n(E4, 0.75), n(D4, 0.75), n(C4, 0.75), n(D4, 0.75), n(C4, 1.75)],
    ],
  },
  billi_mausi: {
    bpm: 110,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_G, CHORD_F, CHORD_C],
    lines: [
      [n(C4, 0.75), n(E4, 0.75), n(G4, 0.75), n(G4, 0.75), n(A4, 1), n(G4, 1.25)],
      [n(F4, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 0.75), n(D4, 1.5)],
      [n(E4, 0.75), n(G4, 0.75), n(C5, 0.75), n(A4, 0.75), n(G4, 1.25)],
      [n(F4, 0.75), n(E4, 0.75), n(D4, 0.75), n(C4, 1.75)],
    ],
  },
  mani_mau: {
    bpm: 104,
    timeSignature: 4,
    percussionStyle: 'gentle_chime',
    chords: [CHORD_C, CHORD_AM, CHORD_F, CHORD_G],
    lines: [
      [n(G4, 0.75), n(E4, 0.75), n(G4, 0.75), n(A4, 0.75), n(G4, 1.5)],
      [n(E4, 0.75), n(D4, 0.75), n(C4, 0.75), n(D4, 0.75), n(E4, 1.5)],
      [n(G4, 0.75), n(A4, 0.75), n(C5, 0.75), n(A4, 0.75), n(G4, 1.5)],
      [n(E4, 0.75), n(G4, 0.75), n(E4, 0.75), n(D4, 0.75), n(C4, 1.75)],
    ],
  },
  zuku_zuku: {
    bpm: 114,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_F, CHORD_G, CHORD_C],
    lines: [
      [n(C4, 0.5), n(D4, 0.5), n(E4, 0.5), n(G4, 0.5), n(G4, 0.75), n(A4, 0.75), n(G4, 1.25)],
      [n(E4, 0.5), n(G4, 0.5), n(A4, 0.5), n(C5, 0.5), n(A4, 0.75), n(G4, 1.25)],
      [n(G4, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 0.75), n(D4, 1.25)],
      [n(E4, 0.75), n(G4, 0.75), n(E4, 0.75), n(C4, 1.75)],
    ],
  },
  tara_chamka: {
    bpm: 102,
    timeSignature: 4,
    percussionStyle: 'gentle_chime',
    chords: [CHORD_C, CHORD_F, CHORD_AM, CHORD_G],
    lines: [
      [n(C4, 1), n(E4, 1), n(G4, 1), n(A4, 1), n(G4, 1.5)],
      [n(A4, 1), n(C5, 1), n(A4, 1), n(G4, 1.5)],
      [n(G4, 1), n(E4, 1), n(D4, 1), n(E4, 1.5)],
      [n(D4, 0.75), n(E4, 0.75), n(D4, 0.75), n(C4, 2)],
    ],
  },
  koyal_rani: {
    bpm: 108,
    timeSignature: 4,
    percussionStyle: 'gentle_chime',
    chords: [CHORD_C, CHORD_AM, CHORD_F, CHORD_G],
    lines: [
      [n(E4, 0.75), n(G4, 0.75), n(C5, 1), n(A4, 0.75), n(G4, 1.25)],
      [n(A4, 0.75), n(G4, 0.75), n(E4, 1), n(D4, 1.25)],
      [n(C5, 0.75), n(A4, 0.75), n(C5, 0.75), n(A4, 0.75), n(G4, 1.25)],
      [n(E4, 0.75), n(G4, 0.75), n(E4, 0.75), n(C4, 1.75)],
    ],
  },
  chandoba_hasla: {
    bpm: 106,
    timeSignature: 4,
    percussionStyle: 'gentle_chime',
    chords: [CHORD_C, CHORD_F, CHORD_C, CHORD_G],
    lines: [
      [n(G4, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 0.75), n(G4, 1), n(A4, 1.25)],
      [n(C5, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 0.75), n(D4, 1.5)],
      [n(E4, 0.75), n(G4, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 1.25)],
      [n(D4, 0.75), n(E4, 0.75), n(D4, 0.75), n(C4, 1.75)],
    ],
  },
  kilbil_chiv: {
    bpm: 110,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_F, CHORD_DM, CHORD_G],
    lines: [
      [n(E4, 0.75), n(E4, 0.75), n(G4, 0.75), n(A4, 0.75), n(G4, 1.25)],
      [n(A4, 0.75), n(G4, 0.75), n(E4, 0.75), n(D4, 0.75), n(C4, 1.25)],
      [n(D4, 0.75), n(E4, 0.75), n(G4, 0.75), n(C5, 0.75), n(A4, 1.25)],
      [n(G4, 0.75), n(E4, 0.75), n(D4, 0.75), n(C4, 1.75)],
    ],
  },
  suraj_chanda: {
    bpm: 112,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_F, CHORD_G, CHORD_C],
    lines: [
      [n(C4, 0.75), n(E4, 0.75), n(G4, 0.75), n(C5, 1), n(A4, 0.75), n(G4, 1.25)],
      [n(F4, 0.75), n(G4, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 1.25)],
      [n(G4, 0.75), n(A4, 0.75), n(C5, 0.75), n(A4, 0.75), n(G4, 1.25)],
      [n(E4, 0.75), n(D4, 0.75), n(E4, 0.75), n(C4, 1.75)],
    ],
  },
  nannha_munna: {
    bpm: 116,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_G, CHORD_F, CHORD_C],
    lines: [
      [n(C4, 0.75), n(C4, 0.75), n(E4, 0.75), n(G4, 0.75), n(C5, 1), n(G4, 1.25)],
      [n(A4, 0.75), n(G4, 0.75), n(F4, 0.75), n(E4, 0.75), n(D4, 1.25)],
      [n(G4, 0.75), n(G4, 0.75), n(A4, 0.75), n(C5, 0.75), n(B4, 0.75), n(G4, 1.25)],
      [n(A4, 0.75), n(G4, 0.75), n(E4, 0.75), n(D4, 0.75), n(C4, 1.75)],
    ],
  },
  aai_shaala: {
    bpm: 112,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_F, CHORD_AM, CHORD_G],
    lines: [
      [n(E4, 0.75), n(G4, 0.75), n(A4, 0.75), n(C5, 0.75), n(A4, 1), n(G4, 1.25)],
      [n(G4, 0.75), n(E4, 0.75), n(D4, 0.75), n(E4, 0.75), n(G4, 1.25)],
      [n(A4, 0.75), n(C5, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 1.25)],
      [n(D4, 0.75), n(E4, 0.75), n(D4, 0.75), n(C4, 1.75)],
    ],
  },
  bharat_maza: {
    bpm: 114,
    timeSignature: 4,
    percussionStyle: 'playful_march',
    chords: [CHORD_C, CHORD_F, CHORD_G, CHORD_C],
    lines: [
      [n(G4, 0.75), n(G4, 0.75), n(C5, 1), n(A4, 0.75), n(G4, 1.25)],
      [n(F4, 0.75), n(A4, 0.75), n(G4, 0.75), n(E4, 0.75), n(D4, 1.25)],
      [n(E4, 0.75), n(G4, 0.75), n(C5, 1), n(B4, 0.75), n(A4, 0.75), n(G4, 1.25)],
      [n(A4, 0.75), n(G4, 0.75), n(E4, 0.75), n(C4, 1.75)],
    ],
  },
};

const RHYME_ID_TO_PRESET: Record<string, string> = {
  'rhyme-nur-en-1': 'twinkle_star',
  'rhyme-nur-en-2': 'joyful_major',
  'rhyme-nur-en-3': 'twinkle_baa',
  'rhyme-nur-en-4': 'rain_rain',
  'rhyme-nur-en-5': 'johny_johny',
  'rhyme-nur-en-6': 'humpty_dumpty',
  'rhyme-nur-hi-1': 'machhli_jal',
  'rhyme-nur-hi-2': 'chanda_mama',
  'rhyme-nur-hi-3': 'indian_pentatonic',
  'rhyme-nur-hi-4': 'joyful_major',
  'rhyme-nur-hi-5': 'titli_rani',
  'rhyme-nur-hi-6': 'billi_mausi',
  'rhyme-nur-mr-1': 'ye_re_pavsa',
  'rhyme-nur-mr-2': 'indian_pentatonic',
  'rhyme-nur-mr-3': 'ye_re_pavsa',
  'rhyme-nur-mr-4': 'lakdi_kathi',
  'rhyme-nur-mr-5': 'mani_mau',
  'rhyme-nur-mr-6': 'zuku_zuku',
  'rhyme-lkg-en-1': 'wheels_bus',
  'rhyme-lkg-en-2': 'twinkle_star',
  'rhyme-lkg-en-3': 'joyful_major',
  'rhyme-lkg-en-4': 'itsy_bitsy',
  'rhyme-lkg-en-5': 'jack_jill',
  'rhyme-lkg-en-6': 'mary_lamb',
  'rhyme-lkg-hi-1': 'indian_pentatonic',
  'rhyme-lkg-hi-2': 'joyful_major',
  'rhyme-lkg-hi-3': 'lakdi_kathi',
  'rhyme-lkg-hi-4': 'machhli_jal',
  'rhyme-lkg-hi-5': 'tara_chamka',
  'rhyme-lkg-hi-6': 'koyal_rani',
  'rhyme-lkg-mr-1': 'ye_re_pavsa',
  'rhyme-lkg-mr-2': 'indian_pentatonic',
  'rhyme-lkg-mr-3': 'indian_pentatonic',
  'rhyme-lkg-mr-4': 'chanda_mama',
  'rhyme-lkg-mr-5': 'chandoba_hasla',
  'rhyme-lkg-mr-6': 'kilbil_chiv',
  'rhyme-ukg-en-1': 'joyful_major',
  'rhyme-ukg-en-2': 'twinkle_baa',
  'rhyme-ukg-en-3': 'happy_know_it',
  'rhyme-ukg-en-4': 'row_boat',
  'rhyme-ukg-en-5': 'old_macdonald',
  'rhyme-ukg-en-6': 'london_bridge',
  'rhyme-ukg-hi-1': 'indian_pentatonic',
  'rhyme-ukg-hi-2': 'joyful_major',
  'rhyme-ukg-hi-3': 'nani_morni',
  'rhyme-ukg-hi-4': 'lakdi_kathi',
  'rhyme-ukg-hi-5': 'suraj_chanda',
  'rhyme-ukg-hi-6': 'nannha_munna',
  'rhyme-ukg-mr-1': 'indian_pentatonic',
  'rhyme-ukg-mr-2': 'joyful_major',
  'rhyme-ukg-mr-3': 'nani_morni',
  'rhyme-ukg-mr-4': 'chanda_mama',
  'rhyme-ukg-mr-5': 'aai_shaala',
  'rhyme-ukg-mr-6': 'bharat_maza',
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class KgSingingRhymeEngine {
  private activeNodes = new Set<AudioNode>();
  private activeOscillators = new Set<OscillatorNode>();
  private activeTimers = new Set<ReturnType<typeof setTimeout>>();
  private playbackSeq = 0;
  private status: KgSingingStatus = 'idle';
  private activeRequest: KgSingingPlayRequest | null = null;
  private currentLineIdx = 0;
  private beatCounter = 0;

  constructor() {
    globalAudioCoordinator.registerEngine('kg-singing', () => {
      if (this.status === 'playing' || this.status === 'paused') {
        this.stop();
      }
    });
  }

  public getStatus(): KgSingingStatus {
    return this.status;
  }

  public resolveArrangement(
    rhymeId: string,
    melodyPresetId?: string,
    lang?: 'en-IN' | 'hi-IN' | 'mr-IN'
  ): KgSingingArrangement {
    if (melodyPresetId && CURATED_ARRANGEMENTS[melodyPresetId]) {
      return CURATED_ARRANGEMENTS[melodyPresetId];
    }
    const mapped = RHYME_ID_TO_PRESET[rhymeId];
    if (mapped && CURATED_ARRANGEMENTS[mapped]) {
      return CURATED_ARRANGEMENTS[mapped];
    }
    return lang === 'en-IN'
      ? CURATED_ARRANGEMENTS.joyful_major
      : CURATED_ARRANGEMENTS.indian_pentatonic;
  }

  private clearAllScheduled(): void {
    this.activeTimers.forEach((id) => clearTimeout(id));
    this.activeTimers.clear();

    this.activeOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    });
    this.activeOscillators.clear();

    this.activeNodes.forEach((node) => {
      try {
        node.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    });
    this.activeNodes.clear();

    try {
      speechService.stop();
    } catch {
      // Ignore
    }
  }

  public stop(): void {
    this.playbackSeq++;
    this.clearAllScheduled();
    const prev = this.activeRequest;
    if (this.status !== 'completed' && this.status !== 'idle') {
      this.status = 'stopped';
      prev?.onStateChange?.('stopped');
    } else {
      this.status = 'idle';
    }
    this.activeRequest = null;
    this.currentLineIdx = 0;
  }

  public pause(): boolean {
    if (this.status !== 'playing' || !this.activeRequest) return false;
    this.playbackSeq++;
    this.clearAllScheduled();
    this.status = 'paused';
    this.activeRequest.onStateChange?.('paused');
    return true;
  }

  public async resume(): Promise<boolean> {
    if (this.status !== 'paused' || !this.activeRequest) return false;
    const req: KgSingingPlayRequest = {
      ...this.activeRequest,
      startLineIndex: this.currentLineIdx,
    };
    return this.playRhyme(req);
  }

  /**
   * Plays a warm vocal-formant synthesized singing note (lead melody) with subtle vibrato & breath envelope.
   */
  private scheduleSungLeadNote(
    ctx: AudioContext,
    destination: AudioNode,
    midi: number,
    startTime: number,
    durationSec: number,
    volume: number
  ): void {
    if (midi <= 0 || durationSec <= 0.04) return;
    try {
      const freq = midiToFreq(midi);

      // 1. Primary warm singing triangle + soft sine harmonic body
      const oscMain = ctx.createOscillator();
      const oscWarm = ctx.createOscillator();
      const oscVibrato = ctx.createOscillator();
      const vibratoGain = ctx.createGain();
      const formantFilter = ctx.createBiquadFilter();
      const ampGain = ctx.createGain();

      oscMain.type = 'triangle';
      oscMain.frequency.setValueAtTime(freq, startTime);

      // Octave-unison warmth with +3 cents choral shimmer
      oscWarm.type = 'sine';
      oscWarm.frequency.setValueAtTime(freq * 1.0018, startTime);

      // Natural human singing vibrato (5.2 Hz subtle pitch bloom after attack)
      oscVibrato.type = 'sine';
      oscVibrato.frequency.setValueAtTime(5.2, startTime);
      vibratoGain.gain.setValueAtTime(0, startTime);
      if (durationSec > 0.35) {
        vibratoGain.gain.linearRampToValueAtTime(freq * 0.007, startTime + durationSec * 0.6);
      }

      // Soft vowel formant resonance (~1450 Hz) for smooth melodic singing tone
      formantFilter.type = 'lowpass';
      formantFilter.frequency.setValueAtTime(1650, startTime);
      formantFilter.Q.setValueAtTime(1.4, startTime);

      const safePeak = Math.max(0.02, Math.min(0.32, volume));
      const attack = Math.min(0.045, durationSec * 0.22);
      const releaseStart = Math.max(startTime + attack, startTime + durationSec - 0.06);

      ampGain.gain.setValueAtTime(0.0001, startTime);
      ampGain.gain.linearRampToValueAtTime(safePeak, startTime + attack);
      ampGain.gain.exponentialRampToValueAtTime(safePeak * 0.78, releaseStart);
      ampGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

      oscVibrato.connect(vibratoGain);
      vibratoGain.connect(oscMain.frequency);
      vibratoGain.connect(oscWarm.frequency);

      const warmMix = ctx.createGain();
      warmMix.gain.setValueAtTime(0.55, startTime);

      oscMain.connect(formantFilter);
      oscWarm.connect(warmMix);
      warmMix.connect(formantFilter);
      formantFilter.connect(ampGain);
      ampGain.connect(destination);

      this.activeOscillators.add(oscMain);
      this.activeOscillators.add(oscWarm);
      this.activeOscillators.add(oscVibrato);
      this.activeNodes.add(vibratoGain);
      this.activeNodes.add(formantFilter);
      this.activeNodes.add(warmMix);
      this.activeNodes.add(ampGain);

      const stopTime = startTime + durationSec + 0.03;
      oscMain.start(startTime);
      oscWarm.start(startTime);
      oscVibrato.start(startTime);
      oscMain.stop(stopTime);
      oscWarm.stop(stopTime);
      oscVibrato.stop(stopTime);

      oscMain.onended = () => {
        this.activeOscillators.delete(oscMain);
        this.activeOscillators.delete(oscWarm);
        this.activeOscillators.delete(oscVibrato);
      };
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  /**
   * Plays soft arpeggiated marimba/harp chord accompaniment under a musical line.
   */
  private scheduleChordNote(
    ctx: AudioContext,
    destination: AudioNode,
    midi: number,
    startTime: number,
    durationSec: number,
    volume: number
  ): void {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(midi), startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

      osc.connect(gain);
      gain.connect(destination);

      this.activeOscillators.add(osc);
      this.activeNodes.add(gain);
      osc.start(startTime);
      osc.stop(startTime + durationSec + 0.02);
      osc.onended = () => {
        this.activeOscillators.delete(osc);
        this.activeNodes.delete(gain);
      };
    } catch {
      // Ignore
    }
  }

  /**
   * Plays gentle nursery percussion (warm bass tap or woodblock clap).
   */
  private schedulePercussionHit(
    ctx: AudioContext,
    destination: AudioNode,
    kind: 'kick' | 'woodblock' | 'clap',
    startTime: number,
    volume: number
  ): void {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      if (kind === 'kick') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(125, startTime);
        osc.frequency.exponentialRampToValueAtTime(58, startTime + 0.09);
        gain.gain.setValueAtTime(volume, startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.12);
        osc.connect(gain);
        gain.connect(destination);
        this.activeOscillators.add(osc);
        this.activeNodes.add(gain);
        osc.start(startTime);
        osc.stop(startTime + 0.14);
      } else {
        osc.type = 'triangle';
        const baseFreq = kind === 'clap' ? 880 : 660;
        osc.frequency.setValueAtTime(baseFreq, startTime);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, startTime + 0.045);
        gain.gain.setValueAtTime(volume, startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.065);
        osc.connect(gain);
        gain.connect(destination);
        this.activeOscillators.add(osc);
        this.activeNodes.add(gain);
        osc.start(startTime);
        osc.stop(startTime + 0.08);
      }
    } catch {
      // Ignore
    }
  }

  private scheduleMusicalPhraseAudio(
    ctx: AudioContext,
    destination: AudioNode,
    notes: KgSingingNote[],
    chordTriad: number[],
    beatDurationSec: number,
    mode: KgRhymePlayMode,
    canSpeakLyrics: boolean,
    percussionStyle: KgSingingArrangement['percussionStyle'],
    seq: number,
    onBeatTick?: (beatIdx: number) => void
  ): number {
    const startAt = ctx.currentTime + 0.04;
    let totalBeats = 0;

    // Lead melody volume: prominent in musical_lead or fallback, soft musical guide behind TTS in sing_along, light chime first note in karaoke
    const leadVol =
      mode === 'musical_lead'
        ? 0.24
        : mode === 'sing_along'
        ? canSpeakLyrics
          ? 0.11
          : 0.24
        : 0.04;
    const chordVol = mode === 'karaoke' ? 0.1 : 0.075;
    const drumVol = percussionStyle === 'lullaby' ? 0.04 : 0.07;

    notes.forEach((note, idx) => {
      const noteStart = startAt + totalBeats * beatDurationSec;
      const noteDurSec = Math.max(0.12, note.beats * beatDurationSec * 0.92);

      if (note.midi > 0) {
        // In karaoke mode, only give gentle opening guide chime for first 2 notes
        if (mode !== 'karaoke' || idx < 2) {
          this.scheduleSungLeadNote(ctx, destination, note.midi, noteStart, noteDurSec, leadVol);
        }
      }

      if (note.accent) {
        this.schedulePercussionHit(ctx, destination, 'clap', noteStart, drumVol * 1.15);
      }

      totalBeats += note.beats;
    });

    // Arpeggiated marimba chords + soft beat pulse across totalBeats
    const wholeBeats = Math.max(2, Math.round(totalBeats));
    for (let b = 0; b < wholeBeats; b++) {
      const beatTime = startAt + b * beatDurationSec;
      const chordTone = chordTriad[b % chordTriad.length];
      this.scheduleChordNote(ctx, destination, chordTone, beatTime, beatDurationSec * 0.85, chordVol);
      if (b % 2 === 0) {
        this.scheduleChordNote(
          ctx,
          destination,
          chordTriad[(b + 2) % chordTriad.length] + 12,
          beatTime + beatDurationSec * 0.5,
          beatDurationSec * 0.45,
          chordVol * 0.55
        );
      }

      if (b % 2 === 0) {
        this.schedulePercussionHit(ctx, destination, 'kick', beatTime, drumVol);
      } else {
        this.schedulePercussionHit(ctx, destination, 'woodblock', beatTime, drumVol * 0.72);
      }

      if (onBeatTick) {
        const beatDelayMs = Math.max(0, Math.round(b * beatDurationSec * 1000));
        const t = setTimeout(() => {
          if (seq === this.playbackSeq && this.status === 'playing') {
            this.beatCounter++;
            onBeatTick(this.beatCounter);
          }
        }, beatDelayMs);
        this.activeTimers.add(t);
      }
    }

    return Math.max(1200, Math.round(totalBeats * beatDurationSec * 1000) + 120);
  }

  private speakLineSynced(
    text: string,
    lang: 'en-IN' | 'hi-IN' | 'mr-IN',
    rate: number,
    seq: number
  ): Promise<void> {
    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      // Safety ceiling so speech engine never stalls music loop
      const safetyTimer = setTimeout(done, 8500);
      this.activeTimers.add(safetyTimer);

      void speechService
        .speakSimpleText(text, lang, {
          rate,
          allowConcurrentMusic: true,
          onState: (info) => {
            if (seq !== this.playbackSeq) {
              done();
              return;
            }
            if (info.status === 'completed' || info.status === 'stopped' || info.error) {
              done();
            }
          },
        })
        .then((started) => {
          if (!started) done();
        })
        .catch(() => done());
    });
  }

  public async playRhyme(request: KgSingingPlayRequest): Promise<boolean> {
    globalAudioCoordinator.unlockFromUserGesture();
    globalAudioCoordinator.claimActiveAudio('kg-singing');
    this.stop();
    const seq = ++this.playbackSeq;
    const cleanLines = request.lines.map((l) => l.trim()).filter(Boolean);
    if (cleanLines.length === 0) {
      request.onStateChange?.('stopped');
      return false;
    }

    const arrangement = this.resolveArrangement(
      request.rhymeId,
      request.melodyPresetId,
      request.lang
    );
    const rateMult = Math.max(0.7, Math.min(1.3, request.rateMultiplier || 1));
    const effectiveBpm = (request.bpm || arrangement.bpm) * rateMult;
    const beatDurationSec = 60 / Math.max(64, Math.min(160, effectiveBpm));

    this.activeRequest = request;
    this.status = 'playing';
    this.currentLineIdx = Math.max(0, Math.min(cleanLines.length - 1, request.startLineIndex || 0));
    request.onStateChange?.('playing');

    const audioReady = await globalAudioCoordinator.ensureAudioContextRunning();
    if (seq !== this.playbackSeq || this.status !== 'playing') {
      return false;
    }

    if (!audioReady.ctx || !audioReady.masterGain || audioReady.state !== 'running') {
      // Never pretend to sing with zero audible output when AudioContext failed to resume!
      this.status = 'stopped';
      this.activeRequest = null;
      request.onStateChange?.('stopped');
      request.onError?.(
        audioReady.error ||
          'Musical audio could not start because the browser audio engine is suspended. Please press Play (or OK on your TV remote) again.'
      );
      return false;
    }

    const { ctx, masterGain } = audioReady;

    for (let idx = this.currentLineIdx; idx < cleanLines.length; idx++) {
      if (seq !== this.playbackSeq || this.status !== 'playing') {
        return false;
      }

      this.currentLineIdx = idx;
      request.onLineChange?.(idx);

      const lineNotes = arrangement.lines[idx % arrangement.lines.length];
      const chordTriad = arrangement.chords[idx % arrangement.chords.length];
      const phraseMs = this.scheduleMusicalPhraseAudio(
        ctx,
        masterGain,
        lineNotes,
        chordTriad,
        beatDurationSec,
        request.mode,
        request.canSpeakLyrics,
        arrangement.percussionStyle,
        seq,
        request.onBeatTick
      );

      const waitMusic = new Promise<void>((resolve) => {
        const timer = setTimeout(() => {
          this.activeTimers.delete(timer);
          resolve();
        }, phraseMs);
        this.activeTimers.add(timer);
      });

      // In Sing Along mode, layer expressive rhythmic vocal lyric delivery alongside musical melody
      if (request.mode === 'sing_along' && request.canSpeakLyrics) {
        const speechRate = Math.max(0.75, Math.min(1.12, 0.92 * rateMult));
        await Promise.all([
          waitMusic,
          this.speakLineSynced(cleanLines[idx], request.lang, speechRate, seq),
        ]);
      } else {
        await waitMusic;
      }

      if (seq !== this.playbackSeq || this.status !== 'playing') {
        return false;
      }
    }

    if (seq === this.playbackSeq && this.status === 'playing') {
      this.status = 'completed';
      this.activeRequest = null;
      this.currentLineIdx = 0;
      request.onStateChange?.('completed');
      request.onComplete?.(true);
      return true;
    }

    return false;
  }

  public async playSingleLine(
    request: Omit<KgSingingPlayRequest, 'startLineIndex'> & { lineIndex: number }
  ): Promise<boolean> {
    globalAudioCoordinator.unlockFromUserGesture();
    globalAudioCoordinator.claimActiveAudio('kg-singing');
    this.stop();
    const seq = ++this.playbackSeq;
    const targetLine = (request.lines[request.lineIndex] || '').trim();
    if (!targetLine) return false;

    const arrangement = this.resolveArrangement(
      request.rhymeId,
      request.melodyPresetId,
      request.lang
    );
    const rateMult = Math.max(0.7, Math.min(1.3, request.rateMultiplier || 1));
    const effectiveBpm = (request.bpm || arrangement.bpm) * rateMult;
    const beatDurationSec = 60 / Math.max(64, Math.min(160, effectiveBpm));

    this.status = 'playing';
    request.onLineChange?.(request.lineIndex);
    request.onStateChange?.('playing');

    const audioReady = await globalAudioCoordinator.ensureAudioContextRunning();
    if (seq !== this.playbackSeq || this.status !== 'playing') {
      return false;
    }

    if (!audioReady.ctx || !audioReady.masterGain || audioReady.state !== 'running') {
      this.status = 'stopped';
      request.onStateChange?.('stopped');
      request.onError?.(
        audioReady.error ||
          'Musical audio could not start. Please press Play / OK again and verify your device volume.'
      );
      return false;
    }

    const { ctx, masterGain } = audioReady;
    const lineNotes = arrangement.lines[request.lineIndex % arrangement.lines.length];
    const chordTriad = arrangement.chords[request.lineIndex % arrangement.chords.length];
    const phraseMs = this.scheduleMusicalPhraseAudio(
      ctx,
      masterGain,
      lineNotes,
      chordTriad,
      beatDurationSec,
      request.mode,
      request.canSpeakLyrics,
      arrangement.percussionStyle,
      seq,
      request.onBeatTick
    );

    const waitMusic = new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        this.activeTimers.delete(timer);
        resolve();
      }, phraseMs);
      this.activeTimers.add(timer);
    });

    if (request.mode === 'sing_along' && request.canSpeakLyrics) {
      await Promise.all([
        waitMusic,
        this.speakLineSynced(targetLine, request.lang, Math.max(0.75, Math.min(1.12, 0.9 * rateMult)), seq),
      ]);
    } else {
      await waitMusic;
    }

    if (seq === this.playbackSeq && this.status === 'playing') {
      this.status = 'idle';
      request.onStateChange?.('idle');
      request.onComplete?.(true);
      return true;
    }
    return false;
  }
}

export const kgSingingRhymeEngine = new KgSingingRhymeEngine();
