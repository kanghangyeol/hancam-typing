"use client";
import { saveSetting } from './settings';
/** 설정의 소리 켜짐/꺼짐을 따르는 짧은 효과음 (WebAudio, 파일 없음). */
let ctx: AudioContext | null = null;

/** 설정의 소리 크기(0~1). 옛 켜짐/꺼짐 값도 그대로 이어받습니다. */
export function getVolume(): number {
  const v = localStorage.getItem('hancam-volume');
  if (v !== null) return Math.min(1, Math.max(0, Number(v) || 0));
  return localStorage.getItem('hancam-sound') === '0' ? 0 : 0.6;
}
export function setVolume(v: number) { saveSetting({ volume: v }); }

function beep(freq: number, start: number, dur: number, type: OscillatorType = 'square') {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(Math.max(0.002, 0.1 * getVolume()), ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur);
}

export function playSound(kind: 'correct' | 'wrong' | 'done') {
  try {
    if (getVolume() <= 0) return;
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    if (kind === 'correct') { beep(880, 0, 0.09); beep(1320, 0.08, 0.12); }
    else if (kind === 'wrong') { beep(220, 0, 0.16, 'sawtooth'); }
    else { beep(660, 0, 0.1); beep(880, 0.1, 0.1); beep(1320, 0.2, 0.18); }
  } catch {
    // 소리는 실패해도 게임 진행을 막지 않습니다.
  }
}
