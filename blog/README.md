# Blog

Cada entrada es una carpeta: `blog/<nombre-de-la-entrada>/` (el nombre es la URL: `/blog/<nombre>`).

- `index.md`: la entrada en español (obligatorio).
- `index.en.md`: la versión en inglés (opcional; si no existe, en inglés se muestra la española).
- Fotos (`.jpg`, `.png`…) tal cual salen del celular: al publicar se convierten a WebP, se giran bien y se les quita el GPS.

Cabecera de `index.md`:

```
---
title: Mi 2026
date: 2026-12-31
summary: Una línea que aparece en la lista del blog.
cover: portada.jpg
topic: vida
draft: false
---
```

- `cover`: la foto de portada (si no se pone, la primera foto de la carpeta).
- `topic`: `trabajo` o `vida` (si no se pone, `vida`). El blog se abre en Trabajo.
- `draft: true`: borrador, no se publica.
- Foto con pie: `![descripción](foto.jpg "El pie de foto")`.
- Las carpetas que empiezan por `_` se ignoran.
