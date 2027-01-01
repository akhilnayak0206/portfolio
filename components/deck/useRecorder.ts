import { useCallback, useEffect, useRef, useState } from 'react';

export const MAX_SECONDS = 60;
const RATE = 16000; // plenty for speech, and a full minute stays under 2 MB

export type RecorderState = 'empty' | 'asking' | 'recording' | 'saving' | 'recorded' | 'playing';
export type RecorderProblem = '' | 'blocked' | 'missing' | 'silent' | 'failed';

// Browsers record in different formats. WAV plays everywhere, so every recording becomes one.
const toWav = async (recording: Blob) => {
  const ctx = new AudioContext();
  const decoded = await ctx.decodeAudioData(await recording.arrayBuffer());
  ctx.close();
  const length = Math.min(Math.ceil(decoded.duration * RATE), (MAX_SECONDS + 1) * RATE);
  const offline = new OfflineAudioContext(1, length, RATE);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  const samples = (await offline.startRendering()).getChannelData(0);

  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  return new Blob([view], { type: 'audio/wav' });
};

export default function useRecorder() {
  const [state, setState] = useState<RecorderState>('empty');
  const [problem, setProblem] = useState<RecorderProblem>('');
  const [levels, setLevels] = useState<number[]>([]); // loudness, ten times a second
  const [position, setPosition] = useState(0); // seconds played back
  const [voice, setVoice] = useState<Blob | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);
  const cleanUp = useRef<() => void>(() => {});
  const gone = useRef(false);

  const dropPlayer = () => {
    if (!player.current) return;
    player.current.pause();
    URL.revokeObjectURL(player.current.src);
    player.current = null;
  };

  // Closing the form always lets go of the microphone.
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      cleanUp.current();
      dropPlayer();
    };
  }, []);

  const stop = useCallback(() => {
    if (recorder.current?.state === 'recording') recorder.current.stop();
    if (player.current && !player.current.paused) {
      player.current.pause();
      setState('recorded');
    }
  }, []);

  const erase = useCallback(() => {
    dropPlayer();
    setVoice(null);
    setLevels([]);
    setPosition(0);
    setProblem('');
    setState('empty');
  }, []);

  const record = async () => {
    erase();
    // Missing on http pages and in some in-app browsers.
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return setProblem('missing');
    setState('asking');
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      if (gone.current) return;
      setState('empty');
      return setProblem((e as Error).name === 'NotAllowedError' ? 'blocked' : 'missing');
    }
    const release = () => stream.getTracks().forEach((t) => t.stop());
    if (gone.current) return release();

    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    ctx.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    const heard: number[] = [];
    const chunks: Blob[] = [];
    const machine = new MediaRecorder(stream);
    recorder.current = machine;

    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      heard.push(Math.min(1, Math.sqrt(samples.reduce((n, s) => n + s * s, 0) / samples.length) * 4));
      setLevels([...heard]);
      if (heard.length >= MAX_SECONDS * 10 && machine.state === 'recording') machine.stop();
    }, 100);
    cleanUp.current = () => {
      clearInterval(timer);
      release();
      if (ctx.state !== 'closed') ctx.close();
    };

    machine.ondataavailable = (e) => chunks.push(e.data);
    machine.onstop = async () => {
      cleanUp.current();
      if (gone.current) return;
      if (Math.max(0, ...heard) < 0.01) {
        setLevels([]);
        setState('empty');
        return setProblem('silent');
      }
      setState('saving');
      try {
        const wav = await toWav(new Blob(chunks, { type: machine.mimeType }));
        if (gone.current) return;
        setVoice(wav);
        setState('recorded');
      } catch {
        setLevels([]);
        setState('empty');
        setProblem('failed');
      }
    };
    machine.start();
    setState('recording');
  };

  const play = () => {
    if (!player.current) {
      const audio = new Audio(URL.createObjectURL(voice));
      audio.ontimeupdate = () => setPosition(audio.currentTime);
      audio.onended = () => {
        setPosition(0);
        setState('recorded');
      };
      player.current = audio;
    }
    player.current.play().then(() => setState('playing'), () => setProblem('failed'));
  };

  return { state, problem, levels, position, voice, seconds: levels.length / 10, record, stop, play, erase };
}
