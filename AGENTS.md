# Build My PC - Reglas del Proyecto

Simulador web 3D para armar PCs y evaluar compatibilidad/rendimiento según perfil de uso (gamer, oficina, diseño, programador).

## Estructura y Stack
- Frontend en `apps/web/`.
- Backend en `apps/api/`
- Escena 3D y simulador en `apps/web/src/scene/`.
- Stack: React, TypeScript, Tailwind CSS, Three.js (`@react-three/fiber`, `@react-three/drei`, `three-stdlib`).
- Assets 3D: modelos `.glb` exportados desde Blender.


## Convenciones de código
- TypeScript estricto: no usar `any` ni `@ts-ignore`.
- No instalar nuevas dependencias sin preguntar antes.
- Estilo visual: oscuro, minimalista, limpio y de alto contraste.
- Priorizar rendimiento en equipos modestos o de baja gama:
  - Liberar geometrías, materiales y texturas (`.dispose()`) cuando corresponda.
  - Precargar modelos `.glb` con `useGLTF.preload` solo cuando sea necesario.
  - Mantener `pixelRatio` acotado en `<Canvas>`.

## Forma de trabajo
- Hacer el cambio mínimo necesario que resuelva la tarea; no refactorizar archivos no relacionados.
- Si una tarea implica modificar más de 2 archivos, explicar brevemente el plan antes de editar.
- Responder de forma directa y concisa.
- Hacer un diseño responsive y fluido y con degradaciones leves, nada de colores resaltados.