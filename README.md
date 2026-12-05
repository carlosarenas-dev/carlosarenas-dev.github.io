# Portfolio — Carlos Arenas

Portfolio interactivo de **Carlos Arenas**, desarrollador Full Stack.
🔗 **https://carlosarenas-dev.github.io**

Una escena 3D (un escritorio con monitor) en la que la cámara entra en la pantalla y abre una interfaz navegable con teclado o ratón: perfil, experiencia, proyectos, stack técnico, formación y contacto. Bilingüe (ES/EN) y adaptada a móvil.

## Tecnologías
- **Angular 21** (standalone, zoneless)
- **Three.js**: escena 3D con iluminación, sombras y bloom
- **GSAP**: transiciones de cámara y animaciones de interfaz
- **GitHub Actions + GitHub Pages**: despliegue automático en cada push a `main`

## Ejecutar en local
```bash
npm install
npx ng serve   # http://localhost:4200
```

El contenido (experiencia, proyectos y habilidades) está en `src/app/content.ts`.
