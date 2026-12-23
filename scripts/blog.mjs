// Prepara el blog para la web: lee blog/<entrada>/index.md (+ index.en.md opcional),
// optimiza sus fotos a WebP y deja en public/blog/ el índice y el HTML de cada entrada.
// Se ejecuta antes de `ng serve` y `ng build` (npm start / npm run build).
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { marked } from 'marked';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'blog');
const OUT = path.join(ROOT, 'public', 'blog');
const SITEMAP = path.join(ROOT, 'public', 'sitemap.xml');
const ORIGIN = 'https://carlosarenas-dev.github.io';
const PHOTO = /\.(jpe?g|png|webp|avif|tiff?)$/i;
const VIDEO = /\.mp4$/i;
const MAX_W = 1600;

/** Cabecera entre líneas `---`: `clave: valor` por línea. */
function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i < 0) continue;
    let v = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
    data[line.slice(0, i).trim()] = v === 'true' ? true : v === 'false' ? false : v;
  }
  return { data, body: text.slice(m[0].length) };
}

/** Foto → WebP (orientada según el celular, sin metadatos como el GPS, como mucho 1600 px de ancho). */
async function photo(src, dest) {
  const info = await sharp(src).rotate().resize({ width: MAX_W, withoutEnlargement: true }).webp({ quality: 78 }).toFile(dest);
  return { w: info.width, h: info.height };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const words = (md) => md.replace(/!\[[^\]]*\]\([^)]*\)/g, '').split(/\s+/).filter(Boolean).length;

async function build() {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  const posts = [];
  const dirs = existsSync(SRC) ? (await readdir(SRC, { withFileTypes: true })).filter((d) => d.isDirectory() && !d.name.startsWith('_')) : [];

  for (const d of dirs) {
    const slug = d.name.toLowerCase();
    const dir = path.join(SRC, d.name);
    if (!existsSync(path.join(dir, 'index.md'))) continue;
    const es = frontmatter(await readFile(path.join(dir, 'index.md'), 'utf8'));
    if (es.data.draft === true) continue; // borrador: no se publica
    const enFile = path.join(dir, 'index.en.md');
    const en = existsSync(enFile) ? frontmatter(await readFile(enFile, 'utf8')) : null;

    // fotos de la carpeta → public/blog/<slug>/<nombre>.webp
    const out = path.join(OUT, slug);
    await mkdir(out, { recursive: true });
    const sizes = {};
    for (const f of await readdir(dir)) {
      if (!PHOTO.test(f)) continue;
      // nombre limpio para la URL: «Foto 2 Playa.JPG» → «foto-2-playa.webp»
      const name = f.replace(PHOTO, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.webp';
      sizes[f] = { file: name, ...(await photo(path.join(dir, f), path.join(out, name))) };
    }
    // videos MP4 (ya recortados y comprimidos): se copian tal cual; la foto con el mismo nombre es su portada
    const videos = {};
    const clean = (f) => f.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9.]+/g, '-');
    for (const f of await readdir(dir)) {
      if (!VIDEO.test(f)) continue;
      await copyFile(path.join(dir, f), path.join(out, clean(f)));
      const base = f.replace(VIDEO, '');
      const poster = Object.keys(sizes).find((k) => k.replace(PHOTO, '') === base);
      videos[f] = { file: clean(f), poster: poster ? sizes[poster] : null };
    }
    const url = (href) => {
      const s = sizes[decodeURIComponent(href)];
      return s ? { src: `/blog/${slug}/${s.file}`, w: s.w, h: s.h } : null;
    };
    // una foto o un video como <figure>; los verticales no ocupan todo el ancho
    let side = 0;
    const figure = ({ href, title, text }, alone = true) => {
      const v = videos[decodeURIComponent(href)];
      const s = v?.poster ?? sizes[decodeURIComponent(href)];
      // las verticales sueltas van al costado del texto, alternando derecha/izquierda
      const tall = s && s.h > s.w ? (alone ? ` class="tall ${side++ % 2 ? 'left' : 'right'}"` : ' class="tall"') : '';
      const size = s ? ` width="${s.w}" height="${s.h}"` : '';
      const media = v
        ? `<video src="/blog/${slug}/${v.file}"${v.poster ? ` poster="/blog/${slug}/${v.poster.file}"` : ''}${size} controls playsinline preload="none" aria-label="${esc(text)}"></video>`
        : s
          ? `<img src="/blog/${slug}/${s.file}" alt="${esc(text)}"${size} loading="lazy" decoding="async">`
          : `<img src="${esc(href)}" alt="${esc(text)}" loading="lazy">`;
      return `<figure${tall}>${media}${title ? `<figcaption>${esc(title)}</figcaption>` : ''}</figure>`;
    };

    // Markdown → HTML; una imagen con título se convierte en foto con pie
    let toc = [];
    const ids = new Set();
    const renderer = {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const plain = html.replace(/<[^>]+>/g, '');
        let id = plain.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'seccion';
        while (ids.has(id)) id += '-2';
        ids.add(id);
        if (depth === 2) toc.push({ id, text: plain });
        return `<h${depth} id="${id}">${html}</h${depth}>`;
      },
      image(t) {
        return figure(t);
      },
      // un párrafo que solo tiene fotos/videos: una sola → figura; varias seguidas → galería en columnas
      paragraph({ tokens }) {
        const media = tokens.filter((t) => !(t.type === 'text' && !t.text.trim()) && t.type !== 'br');
        if (media.length && media.every((t) => t.type === 'image')) {
          const figs = media.map((t) => figure(t, media.length === 1)).join('');
          return media.length > 1 ? `<div class="gallery" style="--n:${media.length}">${figs}</div>\n` : figs + '\n';
        }
        return `<p>${this.parser.parseInline(tokens)}</p>\n`;
      },
      link({ href, text }) {
        const ext = /^https?:/.test(href);
        return `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
      },
    };
    // Markdown no acepta espacios en la ruta de una imagen: «![](foto 2.jpg)» → «![](foto%202.jpg)»
    const fix = (md) => md.replace(/(!\[[^\]]*\]\()([^)"]+?)(\s+"[^"]*")?\)/g, (_, a, src, t = '') => a + encodeURI(src.trim()) + t + ')');
    const render = (md) => {
      toc = [];
      ids.clear();
      side = 0;
      const raw = marked.parse(fix(md), { renderer: Object.assign(new marked.Renderer(), renderer), async: false });
      // foto vertical suelta + los párrafos que la siguen (hasta 3) → bloque de dos columnas: foto a un lado, texto al otro
      const html = raw.replace(/(<figure class="tall (left|right)">[\s\S]*?<\/figure>)\n?((?:<p>[\s\S]*?<\/p>\n){1,3})/g, (_, fig, side, text) => `<div class="split ${side}">${fig}<div class="split-text">${text}</div></div>\n`);
      return { html, toc };
    };

    const date = String(es.data.date ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${d.name}: falta «date: AAAA-MM-DD» en la cabecera`);
    const topic = es.data.topic ?? 'vida';
    if (topic !== 'trabajo' && topic !== 'vida') throw new Error(`${d.name}: «topic» debe ser trabajo o vida`);
    const coverName = es.data.cover ?? Object.keys(sizes)[0];
    const cover = coverName ? url(coverName) : null;

    const rEs = render(es.body);
    await writeFile(path.join(out, 'es.html'), rEs.html);
    const rEn = en ? render(en.body) : null;
    if (rEn) await writeFile(path.join(out, 'en.html'), rEn.html);

    posts.push({
      slug,
      date,
      topic,
      title: { es: es.data.title ?? slug, en: en?.data.title ?? es.data.title ?? slug },
      summary: { es: es.data.summary ?? '', en: en?.data.summary ?? es.data.summary ?? '' },
      en: !!en,
      cover,
      minutes: Math.max(1, Math.round(words(es.body) / 200)),
      toc: { es: rEs.toc, en: rEn?.toc ?? rEs.toc },
    });
  }

  posts.sort((a, b) => b.date.localeCompare(a.date));
  await writeFile(path.join(OUT, 'posts.json'), JSON.stringify(posts));

  // sitemap: la parte del blog se rehace en cada ejecución
  let xml = await readFile(SITEMAP, 'utf8');
  xml = xml.replace(/\s*<url><loc>[^<]*\/blog[^<]*<\/loc>(<lastmod>[^<]*<\/lastmod>)?<\/url>/g, '');
  const urls = [`  <url><loc>${ORIGIN}/blog</loc></url>`, ...posts.map((p) => `  <url><loc>${ORIGIN}/blog/${p.slug}</loc><lastmod>${p.date}</lastmod></url>`)];
  xml = xml.replace('</urlset>', urls.join('\n') + '\n</urlset>');
  await writeFile(SITEMAP, xml);

  console.log(`blog: ${posts.length} entrada(s) publicada(s)`);
}

build().catch((e) => {
  console.error('blog:', e.message);
  process.exit(1);
});
