# Portfolio — Carlos Arenas

Portfolio de **Carlos Arenas**, desarrollador Full Stack: **https://carlosarenas-dev.github.io**

![Portada del portfolio](docs/portada.png)

Incluye perfil, experiencia, proyectos con página de detalle, habilidades, contacto y un blog. Bilingüe (ES/EN), con modo claro y oscuro y adaptado a móvil.

## Tecnologías

- **Angular 21** (standalone, zoneless, signals)
- **GSAP** (ScrollTrigger, SplitText): entradas de secciones y textos
- **Lenis**: desplazamiento suave
- **marked** y **sharp**: convierten las publicaciones en Markdown a HTML y las fotos a WebP sin metadatos
- **GitHub Actions + GitHub Pages**: despliegue automático en cada push a `main`

## Ejecutar en local

```bash
npm install
npm start   # http://localhost:4200
```

## Contenido

- Perfil, experiencia, proyectos y habilidades: `src/app/content.ts`
- Capturas de proyectos: `public/projects/`
- Publicaciones del blog: `blog/` (instrucciones en `blog/README.md`)
