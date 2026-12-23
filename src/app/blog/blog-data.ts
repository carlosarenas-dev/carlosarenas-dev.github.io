import { Injectable } from '@angular/core';
import type { Lang } from '../content';

export type Topic = 'trabajo' | 'vida';

export interface Post {
  slug: string;
  date: string;
  topic: Topic;
  title: Record<Lang, string>;
  summary: Record<Lang, string>;
  /** tiene versión en inglés */
  en: boolean;
  cover: { src: string; w: number; h: number } | null;
  minutes: number;
  /** subtítulos (h2) de la entrada, para el índice lateral */
  toc: Record<Lang, { id: string; text: string }[]>;
}

/** Lee lo que deja `scripts/blog.mjs` en public/blog/. */
@Injectable({ providedIn: 'root' })
export class BlogData {
  private list?: Promise<Post[]>;
  private html = new Map<string, Promise<string>>();

  posts(): Promise<Post[]> {
    return (this.list ??= fetch('/blog/posts.json')
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => []));
  }

  async body(slug: string, lang: Lang, hasEn: boolean): Promise<string> {
    const l = lang === 'en' && hasEn ? 'en' : 'es';
    const key = `${slug}/${l}`;
    if (!this.html.has(key)) this.html.set(key, fetch(`/blog/${slug}/${l}.html`).then((r) => (r.ok ? r.text() : '')));
    return this.html.get(key)!;
  }
}

/** «12 de marzo de 2027» / «March 12, 2027» */
export function longDate(iso: string, lang: Lang) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-PE' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(y, m - 1, d));
}

/** «septiembre» / «September» */
export function monthName(ym: string, lang: Lang) {
  const [y, m] = ym.split('-').map(Number);
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-PE' : 'en-US', { month: 'long', timeZone: 'UTC' }).format(Date.UTC(y, m - 1, 1));
}

/** «02 sep» / «Sep 02» */
export function shortDate(iso: string, lang: Lang) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-PE' : 'en-US', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(Date.UTC(y, m - 1, d)).replace('.', '').replace('-', ' ');
}
