// Lightweight (< 1 KB) bridge so App.tsx and AppContext.tsx can stop active audio
// on navigation/logout WITHOUT statically importing the 134 KB audio engine on initial page load.

type AudioCallback = () => void;

const registeredStopHandlers = new Set<AudioCallback>();
const registeredUnlockHandlers = new Set<AudioCallback>();

export function registerLoadedAudioStopHandler(handler: AudioCallback): void {
  registeredStopHandlers.add(handler);
}

export function registerLoadedAudioUnlockHandler(handler: AudioCallback): void {
  registeredUnlockHandlers.add(handler);
}

export function stopPlatformAudioIfLoaded(): void {
  for (const handler of registeredStopHandlers) {
    try {
      handler();
    } catch {
      // Ignore individual handler errors
    }
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore unsupported SpeechSynthesis environments
  }
}

export function unlockPlatformAudioIfLoaded(): void {
  for (const handler of registeredUnlockHandlers) {
    try {
      handler();
    } catch {
      // Ignore individual handler errors
    }
  }
}
