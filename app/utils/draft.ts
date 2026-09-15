import type { ContentKind } from '~/types/api';




export interface DraftData {
  kind: ContentKind;
  title: string;
  body: string;
}

export const DRAFT_NEW_KEY = 'bridgeu:draft:new';

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const KINDS: ContentKind[] = ['ARTICLE', 'GUIDE', 'NOTE'];

function isDraftData(v: unknown): v is DraftData {
  if (typeof v !== 'object' || v === null) return false;
  const d = v as Record<string, unknown>;
  return (
    KINDS.includes(d.kind as ContentKind) &&
    typeof d.title === 'string' &&
    typeof d.body === 'string'
  );
}

export function saveDraft(storage: StorageLike, key: string, data: DraftData): void {
  try {
    storage.setItem(key, JSON.stringify(data));
  } catch {
    
  }
}

export function loadDraft(storage: StorageLike, key: string): DraftData | null {
  let raw: string | null = null;
  try {
    raw = storage.getItem(key);
  } catch {
    return null;
  }
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isDraftData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function clearDraft(storage: StorageLike, key: string): void {
  try {
    storage.removeItem(key);
  } catch {
    
  }
}


export function hasUsableDraft(data: DraftData | null): boolean {
  if (!data) return false;
  return data.title.trim().length > 0 || data.body.trim().length > 0;
}
