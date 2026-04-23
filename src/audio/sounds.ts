import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

type SoundType = 'swish' | 'bounce' | 'whoosh' | 'score' | 'onfire';

const soundSources: Record<SoundType, number> = {
  swish: require('./assets/swish.wav'),
  bounce: require('./assets/bounce.wav'),
  whoosh: require('./assets/whoosh.wav'),
  score: require('./assets/score.wav'),
  onfire: require('./assets/onfire.wav'),
};

const players: Record<string, AudioPlayer> = {};
let loaded = false;

export function loadSounds(): void {
  if (loaded) return;
  for (const key of Object.keys(soundSources) as SoundType[]) {
    players[key] = createAudioPlayer(soundSources[key]);
    players[key].volume = 0.5;
  }
  loaded = true;
}

export function playSound(type: SoundType, muted: boolean): void {
  if (muted) return;
  if (!loaded) loadSounds();
  const player = players[type];
  if (!player) return;
  try {
    player.seekTo(0);
    player.play();
  } catch {
    // Ignore playback errors
  }
}
