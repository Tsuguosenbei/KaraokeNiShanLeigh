import type { Song, Session } from './types';
export function youtubeId(value: unknown): string | null;
export function moveItem<T>(items:T[],from:number,to:number):T[];
export function nextTrack(state:Session):Session;
export function previousTrack(state:Session):Session;
export function isDuplicate(state:Session,song:Song):boolean;
export function formatTime(seconds:number):string;
