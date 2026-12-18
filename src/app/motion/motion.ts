export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
// マウスやトラックパッドのように、細かく指せてホバーできるポインターです。
export const FINE_POINTER = '(hover: hover) and (pointer: fine)';

export function matchesMedia(query: string): boolean {
  return window.matchMedia?.(query).matches ?? false;
}

export function prefersReducedMotion(): boolean {
  return matchesMedia(REDUCED_MOTION);
}

// current から target へ、経過時間 dt (ms) のぶんだけ近づけます。
// tau (ms) が大きいほどゆっくり追いかけます。フレームの間隔が変わっても同じ速さで動きます。
export function damp(current: number, target: number, dt: number, tau: number): number {
  return target + (current - target) * Math.exp(-dt / tau);
}
