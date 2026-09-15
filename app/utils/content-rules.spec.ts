import { describe, expect, it } from 'vitest';
import { allowedTransitions, canDelete, statusLabel } from './content-rules';



describe('allowedTransitions', () => {
  it('автор: DRAFT → PUBLISHED | ARCHIVED', () => {
    expect(allowedTransitions('DRAFT', { isAuthor: true, canModerate: false })).toEqual([
      'PUBLISHED',
      'ARCHIVED',
    ]);
  });

  it('автор: PUBLISHED → только ARCHIVED', () => {
    expect(allowedTransitions('PUBLISHED', { isAuthor: true, canModerate: false })).toEqual([
      'ARCHIVED',
    ]);
  });

  it('автор: ARCHIVED → только DRAFT', () => {
    expect(allowedTransitions('ARCHIVED', { isAuthor: true, canModerate: false })).toEqual(['DRAFT']);
  });

  it('модератор (не автор): любой переход, кроме текущего', () => {
    expect(allowedTransitions('DRAFT', { isAuthor: false, canModerate: true })).toEqual([
      'PUBLISHED',
      'ARCHIVED',
    ]);
    expect(allowedTransitions('PUBLISHED', { isAuthor: false, canModerate: true })).toEqual([
      'DRAFT',
      'ARCHIVED',
    ]);
    expect(allowedTransitions('ARCHIVED', { isAuthor: false, canModerate: true })).toEqual([
      'DRAFT',
      'PUBLISHED',
    ]);
  });

  it('чужой без роли: пусто (кнопок перехода нет)', () => {
    expect(allowedTransitions('DRAFT', { isAuthor: false, canModerate: false })).toEqual([]);
    expect(allowedTransitions('PUBLISHED', { isAuthor: false, canModerate: false })).toEqual([]);
  });
});

describe('canDelete', () => {
  it('админ: всё', () => {
    expect(canDelete('DRAFT', { isAuthor: false, isAdmin: true })).toBe(true);
    expect(canDelete('PUBLISHED', { isAuthor: false, isAdmin: true })).toBe(true);
    expect(canDelete('ARCHIVED', { isAuthor: true, isAdmin: true })).toBe(true);
  });

  it('автор: только черновик (модератор удалять не может)', () => {
    expect(canDelete('DRAFT', { isAuthor: true, isAdmin: false })).toBe(true);
    expect(canDelete('PUBLISHED', { isAuthor: true, isAdmin: false })).toBe(false);
    expect(canDelete('ARCHIVED', { isAuthor: true, isAdmin: false })).toBe(false);
  });

  it('чужой: ничего', () => {
    expect(canDelete('DRAFT', { isAuthor: false, isAdmin: false })).toBe(false);
  });
});

describe('statusLabel', () => {
  it('человеческие статусы', () => {
    expect(statusLabel('DRAFT')).toBe('Черновик');
    expect(statusLabel('PUBLISHED')).toBe('Опубликовано');
    expect(statusLabel('ARCHIVED')).toBe('В архиве');
  });
});
