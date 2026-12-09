# Portfolio — Carlos Arenas

Portfolio interactivo de **Carlos Arenas**, desarrollador Full Stack.
🔗 **https://carlosarenas-dev.github.io**

La portada es un teclado 3D con física: las teclas forman el nombre, se pueden empujar con el cursor y la tecla ↵ lleva al resto de la página. Cada sección ocupa una pantalla y se recorre con un desplazamiento por secciones: sobre mí, experiencia, proyectos (con vista previa que sigue al cursor y página de detalle), habilidades técnicas y blandas, y contacto. Bilingüe (ES/EN) y adaptado a móvil.

## Tecnologías
- **Angular 21** (standalone, zoneless, signals)
- **Three.js**: teclas 3D de la portada y fondo de puntos animado con shaders
- **cannon-es**: física de las teclas
- **GSAP** (ScrollTrigger, SplitText): entradas de secciones, textos y transiciones entre páginas
- **Lenis**: desplazamiento suave y por secciones
- **GitHub Actions + GitHub Pages**: despliegue automático en cada push a `main`

## Ejecutar en local
```bash
npm install
npx ng serve   # http://localhost:4200
```

El contenido (perfil, experiencia, proyectos y habilidades) está en `src/app/content.ts`; las capturas de proyectos, en `public/projects/`.
