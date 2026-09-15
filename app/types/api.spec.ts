import { describe, expect, it } from 'vitest';
import {
  apiErrorMessage,
  formatDate,
  kindLabel,
  notificationTitle,
  reasonLabel,
  rolesFromToken,
} from './api';
import type { NotificationItem } from './api';




function errWith(status: number, message?: string | string[]) {
  return { status, statusCode: status, data: { statusCode: status, message: message ?? 'Oops' } };
}

describe('apiErrorMessage', () => {
  it('429 → позже', () => {
    expect(apiErrorMessage(errWith(429))).toBe('Слишком много запросов. Попробуйте позже.');
  });

  it('413 → про 2 МБ', () => {
    expect(apiErrorMessage(errWith(413))).toBe('Файл должен быть не больше 2 МБ.');
  });

  it('403 → нет доступа, без деталей', () => {
    expect(apiErrorMessage(errWith(403, 'Forbidden resource'))).toBe(
      'У вас нет доступа к этому действию.',
    );
  });

  it('503 → загрузка недоступна', () => {
    expect(apiErrorMessage(errWith(503))).toBe('Загрузка файлов временно недоступна.');
  });

  it('409 email → понятный текст', () => {
    expect(apiErrorMessage(errWith(409, 'Email already exists'))).toBe(
      'Такой email уже зарегистрирован.',
    );
  });

  it('409 жалоба → понятный текст', () => {
    expect(apiErrorMessage(errWith(409, 'Already reported'))).toBe(
      'Вы уже пожаловались на эту запись.',
    );
  });

  it('401 login → generic, причину не раскрываем', () => {
    expect(apiErrorMessage(errWith(401, 'Invalid email or password'))).toBe(
      'Неверный email или пароль.',
    );
  });

  it('400 Nothing to update → человеческий текст', () => {
    expect(apiErrorMessage(errWith(400, 'Nothing to update'))).toBe(
      'Нечего сохранять — измените хотя бы одно поле.',
    );
  });

  it('404 без message → «Не найдено»', () => {
    expect(apiErrorMessage(errWith(404))).toBe('Не найдено.');
  });

  it('массив message склеивается, но неизвестный текст скрыт за fallback', () => {
    expect(apiErrorMessage(errWith(400, ['a', 'b']), 'Фолбэк')).toBe('Фолбэк');
  });

  it('пустая ошибка → fallback', () => {
    expect(apiErrorMessage({}, 'Фолбэк')).toBe('Фолбэк');
    expect(apiErrorMessage(null)).toBe('Что-то пошло не так');
  });
});

function jwt(payload: unknown): string {
  const b64 = (o: unknown) =>
    Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g, '-').replace(/\
  return `h.${b64(payload)}.s`;
}

describe('rolesFromToken', () => {
  it('достаёт роли из claims', () => {
    expect(rolesFromToken(jwt({ sub: '1', roles: ['USER'] }))).toEqual(['USER']);
    expect(rolesFromToken(jwt({ sub: '1', roles: ['MODERATOR', 'ADMIN'] }))).toEqual([
      'MODERATOR',
      'ADMIN',
    ]);
  });

  it('битый токен / пусто → []', () => {
    expect(rolesFromToken(null)).toEqual([]);
    expect(rolesFromToken('')).toEqual([]);
    expect(rolesFromToken('not-a-jwt')).toEqual([]);
    expect(rolesFromToken(jwt({ sub: '1' }))).toEqual([]);
  });
});

describe('labels', () => {
  it('kindLabel', () => {
    expect(kindLabel('ARTICLE')).toBe('Статья');
    expect(kindLabel('GUIDE')).toBe('Гайд');
    expect(kindLabel('NOTE')).toBe('Заметка');
  });

  it('reasonLabel покрывает все причины', () => {
    expect(reasonLabel('SPAM')).toBe('Спам');
    expect(reasonLabel('HARASSMENT')).toBe('Травля');
    expect(reasonLabel('MISINFORMATION')).toBe('Дезинформация');
    expect(reasonLabel('COPYRIGHT')).toBe('Нарушение авторских прав');
    expect(reasonLabel('OTHER')).toBe('Другое');
  });

  it('notificationTitle: технический текст сервера не показываем', () => {
    const n = {
      id: '1',
      type: 'REPORT_RESOLVED',
      title: 'Your report has been resolved',
      createdAt: new Date().toISOString(),
    } as NotificationItem;
    expect(notificationTitle(n)).toBe('Решение по вашей жалобе');
    expect(notificationTitle(n)).not.toContain('Your report');
  });
});

describe('formatDate', () => {
  it('относительное время', () => {
    const now = Date.now();
    expect(formatDate(new Date(now - 30 * 1000).toISOString())).toBe('только что');
    expect(formatDate(new Date(now - 5 * 60 * 1000).toISOString())).toBe('5 мин назад');
    expect(formatDate(new Date(now - 3 * 60 * 60 * 1000).toISOString())).toBe('3 ч назад');
    expect(formatDate(new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString())).toBe('2 дн назад');
  });

  it('старые даты — календарём', () => {
    expect(formatDate('2020-01-05T10:00:00.000Z')).toContain('2020');
  });
});
