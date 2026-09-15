import type { ContentStatus } from '~/types/api';


export function allowedTransitions(
  status: ContentStatus,
  opts: { isAuthor: boolean; canModerate: boolean },
): ContentStatus[] {
  if (!opts.isAuthor && !opts.canModerate) return [];
  if (opts.canModerate && !opts.isAuthor) {
    
    return (['DRAFT', 'PUBLISHED', 'ARCHIVED'] as ContentStatus[]).filter((s) => s !== status);
  }
  switch (status) {
    case 'DRAFT': return ['PUBLISHED', 'ARCHIVED'];
    case 'PUBLISHED': return ['ARCHIVED'];
    case 'ARCHIVED': return ['DRAFT'];
  }
}

export function canDelete(
  status: ContentStatus,
  opts: { isAuthor: boolean; isAdmin: boolean },
): boolean {
  if (opts.isAdmin) return true;
  return opts.isAuthor && status === 'DRAFT';
}

export function statusLabel(status: ContentStatus): string {
  switch (status) {
    case 'DRAFT': return 'Черновик';
    case 'PUBLISHED': return 'Опубликовано';
    case 'ARCHIVED': return 'В архиве';
  }
}
