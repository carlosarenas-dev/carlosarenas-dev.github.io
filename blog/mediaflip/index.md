---
title: MediaFlip, un conversor hecho a medida
date: 2026-12-09
topic: trabajo
summary: Un cliente que conocí por Discord necesitaba convertir animaciones y videos sin perder un solo color. Así nació MediaFlip.
cover: ventana.webp
---
Algunos proyectos empiezan con una conversación casual. Este empezó en **Discord**, con alguien que tenía un problema muy concreto y que terminó siendo mi cliente.

## El problema

Necesitaba convertir animaciones Flash (SWF) a GIF y videos a MP4 para publicarlos en la web. Parece sencillo, pero había una condición que lo cambiaba todo: **los colores no podían cambiar ni un poco**. Ni bandas en los degradados, ni tonos lavados, ni parpadeos.

Las herramientas que había probado no lo lograban. Así que le propuse hacerle una a medida.

## Lo que construí

![La ventana de MediaFlip](ventana.webp "MediaFlip: un solo .exe, con pestañas.")

**MediaFlip** es una app de escritorio para Windows, hecha en **C#** con WinForms y **FFmpeg** por debajo. Es portable: un solo `.exe`, con una pestaña para animaciones y otra para video, y también se puede usar desde la línea de comandos.

## Lo difícil: los colores

La parte más interesante fue pelearme con el color.

- **En los GIF**, cada fotograma solo admite 256 colores. Cuando un degradado cambiaba entero, lo que no cabía aparecía como bandas. Terminé escribiendo **mi propio codificador de GIF sin pérdida**: los píxeles exactos se quedan exactos, y solo donde no alcanza la paleta aplica un tramado suave. Las zonas con bandas visibles bajaron de casi un 6 % a menos del 0,3 %.
- **En los videos**, descubrí que una opción aparentemente inofensiva de FFmpeg convertía los colores de un estándar a otro sin avisar. Lo arreglé declarando el formato de color original antes de procesar, y elegí el códec y el formato de píxel **midiendo cómo se veía cada combinación en Chrome y Firefox**, no confiando en la teoría.

## Trabajar con el cliente

Cada versión salía de sus pruebas reales. Me mandaba lo que no le convencía, yo lo reproducía, medía y corregía. En menos de una semana pasamos de un prototipo a una herramienta que usa de verdad.

## Lo que me llevo

Aprendí más sobre espacios de color y codificación de video en esos días que en mucho tiempo. Y confirmé algo que me gusta de este trabajo: **escuchar bien el problema del cliente vale más que la primera solución que se te ocurre**.

## Discord como punto de partida

Hubo algo más que me dejó este proyecto, y no tiene que ver con el código. **Aprendí que podía crecer usando plataformas como Discord**: ahí conocí a mi cliente, ahí hablábamos de cada versión y ahí sigo en contacto con él.

Me di cuenta de que no necesitaba esperar a que los clientes llegaran por otros medios. Si una conversación en un servidor había terminado en un proyecto real, podía pasar otra vez.

Así que empecé a proyectarme: **armar mi propia base en Discord**, un servidor donde conocer a más personas que necesiten algo a medida, mostrar lo que hago y mantener el contacto con quienes ya confiaron en mí.

El código está en [GitHub](https://github.com/carlosarenas-dev/mediaflip).
