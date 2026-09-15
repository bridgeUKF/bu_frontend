import { describe, expect, it } from 'vitest';
import {
  DRAFT_NEW_KEY,
  clearDraft,
  hasUsableDraft,
  loadDraft,
  saveDraft,
} from './draft';
import type { DraftData } from './draft';

function fakeStorage(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    setItem: (k: string, v: string) => { map.set(k, v); },
    removeItem: (k: string) => { map.delete(k); },
  };
}

const draft: DraftData = { kind: 'ARTICLE', title: 'Черновик', body: 'Текст **md**' };

describe('draft storage helpers', () => {
  it('save/load roundtrip', () => {
    const s = fakeStorage();
    saveDraft(s, DRAFT_NEW_KEY, draft);
    expect(loadDraft(s, DRAFT_NEW_KEY)).toEqual(draft);
  });

  it('load возвращает null, если пусто', () => {
    expect(loadDraft(fakeStorage(), DRAFT_NEW_KEY)).toBeNull();
  });

  it('load возвращает null на битом JSON и не падает', () => {
    expect(loadDraft(fakeStorage({ [DRAFT_NEW_KEY]: '{oops' }), DRAFT_NEW_KEY)).toBeNull();
  });

  it('load возвращает null на чужой форме', () => {
    const s = fakeStorage({ [DRAFT_NEW_KEY]: JSON.stringify({ foo: 1 }) });
    expect(loadDraft(s, DRAFT_NEW_KEY)).toBeNull();
  });

  it('clear удаляет', () => {
    const s = fakeStorage();
    saveDraft(s, DRAFT_NEW_KEY, draft);
    clearDraft(s, DRAFT_NEW_KEY);
    expect(loadDraft(s, DRAFT_NEW_KEY)).toBeNull();
  });

  it('hasUsableDraft: пустой черновик не предлагаем восстанавливать', () => {
    expect(hasUsableDraft({ kind: 'ARTICLE', title: '', body: '' })).toBe(false);
    expect(hasUsableDraft({ kind: 'ARTICLE', title: '  ', body: '' })).toBe(false);
    expect(hasUsableDraft(draft)).toBe(true);
    expect(hasUsableDraft(null)).toBe(false);
  });
});
