import { marked } from 'marked';
import DOMPurify from 'isomorphic-dompurify';



export function renderMarkdown(source: string): string {
  if (!source || !source.trim()) return '';
  const dirty = marked.parse(source, { breaks: false }) as string;
  return DOMPurify.sanitize(dirty);
}


export function stripMarkdown(source: string): string {
  if (!source) return '';
  return source
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*?)`/g, '$1')
    .replace(/!\[([^\]]*?)\]\([^)]*?\)/g, '$1')
    .replace(/\[([^\]]*?)\]\([^)]*?\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*([-*+]\s+|\d+\.\s+)/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/[*_~]{1,3}(\S(?:.*?\S)?)[*_~]{1,3}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
