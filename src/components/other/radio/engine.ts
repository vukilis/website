// Shared radio engine: one <audio> element and one state object for every
// player on the page (nav dropdown, mobile menu, home card, mini player).
// The engine lives on `window` so it survives ClientRouter page swaps.

export type RadioGenre = 'lofi' | 'synth';

export interface Station {
  id: string;
  name: string;
  host: string;
  subtitle: string;
  genre: RadioGenre;
  url: string;
}

export type RadioStatus = 'idle' | 'connecting' | 'playing' | 'paused' | 'error';

export interface RadioState {
  status: RadioStatus;
  index: number;
  volume: number;
  muted: boolean;
  /** ms timestamp when the current station started playing, 0 when not on air */
  onAirSince: number;
  /** true once the visitor pressed play during this session */
  activated: boolean;
}

type Listener = (state: Readonly<RadioState>, station: Station) => void;

export interface RadioEngine {
  readonly stations: readonly Station[];
  readonly state: Readonly<RadioState>;
  station(): Station;
  subscribe(fn: Listener): () => void;
  toggle(): void;
  play(index?: number): void;
  stop(): void;
  next(): void;
  prev(): void;
  random(): void;
  setVolume(volume: number): void;
  toggleMute(): void;
}

// Verified 24/7 live lofi + synthwave streams (HTTPS, browser-playable).
export const STATIONS: readonly Station[] = [
  { id: 'box-lofi', name: 'Lofi', host: 'Box Radio', subtitle: 'Lofi beats around the clock', genre: 'lofi', url: 'https://boxradio-edge-00.streamafrica.net/lofi' },
  { id: 'flux-chillhop', name: 'Chillhop', host: 'FluxFM', subtitle: 'Chillhop & lofi hip hop', genre: 'lofi', url: 'https://channels.fluxfm.de/chillhop/externalembedflxhp/stream.mp3' },
  { id: 'record-lofi', name: 'Lo-Fi', host: 'Radio Record', subtitle: 'Late-night lo-fi from Russia', genre: 'lofi', url: 'https://radiorecord.hostingradio.ru/lofi96.aacp' },
  { id: 'nightride-chillsynth', name: 'Chill Synth', host: 'Nightride FM', subtitle: 'Chill synthwave & retrowave', genre: 'synth', url: 'https://stream.nightride.fm/chillsynth.mp3' },
  { id: 'nightride-spacesynth', name: 'SpaceSynth', host: 'Nightride FM', subtitle: 'Spacesynth & retro futurism', genre: 'synth', url: 'https://stream.nightride.fm/spacesynth.mp3' },
  { id: 'yes-synthwave', name: 'Synthwave', host: '24/7 Radio', subtitle: 'Non-stop synthwave classics', genre: 'synth', url: 'https://ec6.yesstreaming.net:1745/stream' },
];

const KEY_VOLUME = 'radio-volume';
const KEY_MUTED = 'radio-muted';
const KEY_STATION = 'radio-station';
const MAX_RETRIES = 2;

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* storage blocked */ }
}

function createEngine(): RadioEngine {
  const audio = new Audio();
  audio.preload = 'none';

  const savedVolume = Number.parseFloat(read(KEY_VOLUME) ?? '');
  const savedIndex = STATIONS.findIndex((s) => s.id === read(KEY_STATION));

  const state: RadioState = {
    status: 'idle',
    index: Math.max(0, savedIndex),
    volume: Number.isFinite(savedVolume) ? Math.min(1, Math.max(0, savedVolume)) : 0.6,
    muted: read(KEY_MUTED) === '1',
    onAirSince: 0,
    activated: false,
  };
  audio.volume = state.volume;
  audio.muted = state.muted;

  const listeners = new Set<Listener>();
  let retries = 0;
  let retryTimer = 0;
  let ticker = 0;

  const station = (): Station => STATIONS[state.index] ?? STATIONS[0]!;

  const emit = (): void => {
    const s = station();
    listeners.forEach((fn) => fn(state, s));
  };

  const setStatus = (status: RadioStatus): void => {
    state.status = status;
    if (status === 'playing') {
      if (!state.onAirSince) state.onAirSince = Date.now();
      if (!ticker) ticker = window.setInterval(emit, 1000);
    } else {
      if (status !== 'connecting') state.onAirSince = 0;
      window.clearInterval(ticker);
      ticker = 0;
    }
    syncMediaSession();
    emit();
  };

  // Live streams: pausing tears the connection down so it stops downloading,
  // and resuming reconnects to the live edge instead of stale buffered audio.
  const detach = (): void => {
    window.clearTimeout(retryTimer);
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  };

  const connect = (): void => {
    audio.src = station().url;
    audio.load();
    audio.play().catch((err: unknown) => {
      if (err instanceof DOMException && err.name === 'AbortError') return; // superseded by a newer play()
      fail();
    });
  };

  const fail = (): void => {
    if (state.status !== 'connecting' && state.status !== 'playing') return;
    if (retries < MAX_RETRIES) {
      retries += 1;
      setStatus('connecting');
      window.clearTimeout(retryTimer);
      retryTimer = window.setTimeout(connect, 1200 * retries);
      return;
    }
    detach();
    setStatus('error');
  };

  audio.addEventListener('playing', () => { retries = 0; setStatus('playing'); });
  audio.addEventListener('waiting', () => { if (state.status === 'playing') setStatus('connecting'); });
  audio.addEventListener('error', fail);
  audio.addEventListener('ended', fail); // a live stream "ending" means the server dropped us

  const play = (index = state.index): void => {
    const count = STATIONS.length;
    const nextIndex = ((index % count) + count) % count;
    if (nextIndex !== state.index) state.onAirSince = 0;
    state.index = nextIndex;
    state.activated = true;
    write(KEY_STATION, station().id);
    retries = 0;
    window.clearTimeout(retryTimer);
    setStatus('connecting');
    connect();
  };

  const stop = (): void => {
    if (state.status === 'idle' || state.status === 'paused') return;
    detach();
    setStatus(state.activated ? 'paused' : 'idle');
  };

  const engine: RadioEngine = {
    stations: STATIONS,
    state,
    station,
    subscribe(fn) {
      listeners.add(fn);
      fn(state, station());
      return () => { listeners.delete(fn); };
    },
    toggle() {
      if (state.status === 'playing' || state.status === 'connecting') stop();
      else play();
    },
    play,
    stop,
    next() { play(state.index + 1); },
    prev() { play(state.index - 1); },
    random() {
      if (STATIONS.length < 2) return play(0);
      let idx = state.index;
      while (idx === state.index) idx = Math.floor(Math.random() * STATIONS.length);
      play(idx);
    },
    setVolume(volume) {
      state.volume = Math.min(1, Math.max(0, volume));
      audio.volume = state.volume;
      if (state.volume > 0 && state.muted) { state.muted = false; audio.muted = false; write(KEY_MUTED, '0'); }
      write(KEY_VOLUME, String(state.volume));
      emit();
    },
    toggleMute() {
      state.muted = !state.muted;
      audio.muted = state.muted;
      if (!state.muted && state.volume === 0) { state.volume = 0.5; audio.volume = 0.5; write(KEY_VOLUME, '0.5'); }
      write(KEY_MUTED, state.muted ? '1' : '0');
      emit();
    },
  };

  // Lock screen / headset / keyboard media keys
  function syncMediaSession(): void {
    if (!('mediaSession' in navigator)) return;
    const s = station();
    const active = state.status === 'playing' || state.status === 'connecting';
    if (state.activated && typeof MediaMetadata !== 'undefined') {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${s.host} · ${s.name}`,
        artist: s.subtitle,
        album: 'The Masked Frequency',
        artwork: [
          { src: '/web-app-manifest-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/web-app-manifest-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
      });
    }
    navigator.mediaSession.playbackState = active ? 'playing' : state.activated ? 'paused' : 'none';
  }

  if ('mediaSession' in navigator) {
    const handlers: [MediaSessionAction, () => void][] = [
      ['play', () => play()],
      ['pause', stop],
      ['stop', stop],
      ['nexttrack', () => engine.next()],
      ['previoustrack', () => engine.prev()],
    ];
    for (const [action, handler] of handlers) {
      try { navigator.mediaSession.setActionHandler(action, handler); } catch { /* unsupported action */ }
    }
  }

  return engine;
}

declare global {
  interface Window { __radio?: RadioEngine }
}

export function getRadio(): RadioEngine {
  window.__radio ??= createEngine();
  return window.__radio;
}

export function formatOnAir(since: number): string {
  if (!since) return '00:00';
  const total = Math.max(0, Math.floor((Date.now() - since) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export const STATUS_LABEL: Record<RadioStatus, string> = {
  idle: 'Off air',
  connecting: 'Tuning',
  playing: 'On air',
  paused: 'Paused',
  error: 'No signal',
};

/** Mirror the radio state on <body> for page-level effects (nav glow, etc.). */
export function syncBodyState(status: RadioStatus): void {
  const body = document.body;
  body.classList.toggle('radio-playing', status === 'playing');
  body.classList.toggle('radio-loading', status === 'connecting');
  body.classList.toggle('radio-error', status === 'error');
}
