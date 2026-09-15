import { describe, expect, it } from 'vitest';
import { renderMarkdown, stripMarkdown } from './markdown';



describe('renderMarkdown', () => {
  it('рендерит базовую разметку', () => {
    const html = renderMarkdown('**жирно** и *курсив*');
    expect(html).toContain('<strong>жирно</strong>');
    expect(html).toContain('<em>курсив</em>');
  });

  it('рендерит заголовки и списки', () => {
    const html = renderMarkdown('# Заголовок\n\n- раз\n- два');
    expect(html).toContain('<h1>');
    expect(html).toContain('<li>раз</li>');
  });

  it('вырезает script-теги', () => {
    const html = renderMarkdown('текст <script>alert(1)</script>');
    expect(html).not.toContain('<script');
    expect(html).toContain('текст');
  });

  it('вырезает javascript:-ссылки', () => {
    const html = renderMarkdown('[клик](javascript:alert(1))');
    expect(html).not.toContain('javascript:');
  });

  it('оставляет обычные ссылки', () => {
    const html = renderMarkdown('[ВНЖ](https://example.com/vnz)');
    expect(html).toContain('href="https://example.com/vnz"');
  });

  it('пустой ввод → пустой вывод', () => {
    expect(renderMarkdown('')).toBe('');
    expect(renderMarkdown('   ')).toBe('');
  });
});

describe('stripMarkdown', () => {
  it('снимает разметку для анонсов в карточках', () => {
    expect(stripMarkdown('**жирно** и текст')).toBe('жирно и текст');
    expect(stripMarkdown('# Заголовок')).toBe('Заголовок');
    expect(stripMarkdown('- раз\n- два')).toContain('раз');
  });

  it('схлопывает переносы в одну строку', () => {
    expect(stripMarkdown('строка1\nстрока2')).toBe('строка1 строка2');
  });
});
