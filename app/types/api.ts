

export interface UserRecord {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
  emailVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type RoleName = 'USER' | 'MODERATOR' | 'ADMIN';

export type ContentKind = 'ARTICLE' | 'GUIDE' | 'NOTE';
export type ContentStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface ContentItem {
  id: string;
  authorId: string;
  kind: ContentKind;
  status: ContentStatus;
  title: string;
  body: string;
  likeCount: number;
  dislikeCount: number;
  coverKey?: string | null;
  coverUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ReactionValue = 'LIKE' | 'DISLIKE';

export interface ReactionResult {
  reaction: { id: string; value: ReactionValue } | null;
  likeCount: number;
  dislikeCount: number;
}

export interface StudentProfile {
  id: string;
  userId: string;
  university?: string | null;
  faculty?: string | null;
  studyYear?: number | null;
  bio?: string | null;
  city?: string | null;
  telegram?: string | null;
  github?: string | null;
  linkedin?: string | null;
  website?: string | null;
  interests: string[];
  avatarKey?: string | null;
  avatarUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ReportReason = 'SPAM' | 'HARASSMENT' | 'MISINFORMATION' | 'COPYRIGHT' | 'OTHER';
export type ReportStatus = 'PENDING' | 'RESOLVED' | 'DISMISSED';

export interface ReportItem {
  id: string;
  reporterId: string;
  contentId: string;
  reason: ReportReason;
  details?: string | null;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  content?: {
    id: string;
    title: string;
    status: ContentStatus;
    authorId: string;
  } | null;
}

export type NotificationType = 'REPORT_RESOLVED';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  body?: string | null;
  link?: string | null;
  readAt?: string | null;
  createdAt: string;
}

export interface Paged<T> {
  items: T[];
  total: number;
}

export interface ApiErrorBody {
  statusCode: number;
  message: string | string[];
  error?: string;
}


export function apiErrorMessage(err: unknown, fallback = 'Что-то пошло не так'): string {
  const status = (err as { status?: number; statusCode?: number })?.status
    ?? (err as { statusCode?: number })?.statusCode;
  if (status === 429) return 'Слишком много запросов. Попробуйте позже.';
  if (status === 413) return 'Файл должен быть не больше 2 МБ.';
  if (status === 403) return 'У вас нет доступа к этому действию.';
  if (status === 503) return 'Загрузка файлов временно недоступна.';
  const data = (err as { data?: ApiErrorBody })?.data;
  const raw = data?.message;
  const msg = Array.isArray(raw) ? raw.join(', ') : raw;
  if (!msg) return fallback;
  if (msg === 'Email already exists') return 'Такой email уже зарегистрирован.';
  if (msg === 'Already reported') return 'Вы уже пожаловались на эту запись.';
  if (msg === 'Invalid email or password') return 'Неверный email или пароль.';
  if (msg === 'Invalid access token') return 'Сессия истекла, войдите снова.';
  if (msg === 'Nothing to update') return 'Нечего сохранять — измените хотя бы одно поле.';
  if (msg === 'Profile not found') return 'Профиль пока не создан.';
  if (status === 404) return 'Не найдено.';
  return fallback;
}


export function rolesFromToken(token: string | null): RoleName[] {
  if (!token) return [];
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    const roles = (payload as { roles?: unknown }).roles;
    return Array.isArray(roles) ? (roles as RoleName[]) : [];
  } catch {
    return [];
  }
}

export function kindLabel(kind: ContentKind): string {
  return kind === 'ARTICLE' ? 'Статья' : kind === 'GUIDE' ? 'Гайд' : 'Заметка';
}


export function notificationTitle(n: NotificationItem): string {
  if (n.type === 'REPORT_RESOLVED') return 'Решение по вашей жалобе';
  return n.title;
}

export function reasonLabel(reason: ReportReason): string {  switch (reason) {
    case 'SPAM': return 'Спам';
    case 'HARASSMENT': return 'Травля';
    case 'MISINFORMATION': return 'Дезинформация';
    case 'COPYRIGHT': return 'Нарушение авторских прав';
    default: return 'Другое';
  }
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'только что';
  if (mins < 60) return `${mins} мин назад`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ч назад`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} дн назад`;
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
}
