# Conversación con Gemini (2026-12-08)

El origen de la idea. Ajustes posteriores en `docs/PRD.md`: con backend (cuenta familiar, progreso en Postgres, panel del adulto) en lugar de guardar solo en el navegador, y 6 mundos pensados para 9 años (palabras reales desde el principio, números con multiplicaciones, ortografía de 4.º).

## Pregunta

Quiero hacer una aplicación para enseñar a mi hija mecanografía. ¿Qué es lo mejor para hacerlo, una aplicación web o una aplicación de escritorio? Habría que hacerla para Linux. No quiero que la hagas, simplemente quiero que me digas cuál sería la mejor forma de hacerla y qué tecnología usaríamos y cuántos niveles habría para que aprenda. Y no sé si se puede hacer a modo de juego o algo así más entretenido, ¿no? Hombre, ella tiene que teclear, pero bueno, si puede ser algo así más a modo de juego, mejor.

## Respuesta de Gemini

Una aplicación web (PWA ejecutada en local) es casi siempre la mejor opción para este proyecto, incluso sabiendo que va a correr en Linux. Te ahorra todo el trabajo de empaquetado del sistema operativo y te da acceso inmediato a gráficos, audio y gestión de teclado de primer nivel.

### Web vs. Escritorio en Linux

| Criterio | Aplicación Web (PWA en local) | Escritorio nativo (Godot / Tauri) |
|:--|:--|:--|
| Instalación en Linux | Cero fricción: la abres en Chromium/Firefox y la instalas como app de escritorio (icono propio, pantalla completa, sin barra de direcciones). | Requiere compilar binario, AppImage o Flatpak. |
| Manejo del teclado español | Excelente. La API del navegador distingue posición física (code) y carácter (key), incluidas ñ y tildes. | Muy bueno en Godot; algo más tedioso en frameworks GUI clásicos (GTK/Qt) con teclas muertas. |
| Gamificación y animaciones | Muy fácil con Canvas, SVG, CSS o motores 2D ligeros como Phaser. | Godot brilla si quieres un videojuego completo con físicas, sprites y partículas. |
| Portabilidad futura | Funciona igual en cualquier otro ordenador o tableta con teclado. | Requiere exportar/compilar para cada plataforma. |

Solo merece la pena ir a escritorio nativo si te apetece construir directamente un videojuego 2D/3D completo (en cuyo caso Godot en Linux es nativo y muy cómodo) o si quieres un ejecutable independiente sin depender del navegador (donde Tauri te permite envolver exactamente la misma web en un binario ligero).

### Tecnología recomendada

**Opción 1: Web / PWA (la más práctica y rápida)**

- Frontend: Vite + TypeScript con el framework que te resulte más cómodo (Svelte, Vue o React). Svelte o Vue suelen ir especialmente bien para interfaces muy reactivas sin sobrecarga.
- Capa visual y de juego:
  - Para el teclado guía en pantalla (fundamental para que aprenda qué dedo corresponde a cada tecla): SVG + CSS. Se escala perfecto a cualquier pantalla y puedes iluminar teclas y manos al milisegundo.
  - Si añades minijuegos arcade (palabras que caen, carreras, etc.): Canvas 2D, PixiJS o Phaser.
- Sonido: Web Audio API o Howler.js. En niños, el feedback sonoro (clic agradable al acertar, sonido suave al fallar, fanfarria al subir de nivel) multiplica el enganche.
- Persistencia: localStorage o IndexedDB. No necesitas servidor ni base de datos; guardas en local su progreso, estrellas, rachas y un mapa de calor de qué teclas falla más para reforzarlas.

**Opción 2: Videojuego puro en Linux**

- Godot Engine (GDScript): Corre de forma nativa en Linux, pesa muy poco, tiene un editor visual excelente para animaciones y partículas, y además puede exportar a Web (HTML5) si algún día quieres abrirlo en otro equipo.

**Detalle técnico clave para teclado español:** Al escuchar pulsaciones, usa `event.code` para saber qué tecla física ha pulsado (y así iluminar el dedo correcto en el teclado virtual) y `event.key` para validar el carácter resultante. Ten en cuenta las dead keys (tildes): al pulsar la tilde antes de la vocal, el navegador dispara primero un evento con `key === "Dead"` y después la vocal acentuada (á, é, etc.).

### Cuántos niveles y cómo estructurarlos

Para que no se aburra ni se frustre, lo ideal son 15 niveles agrupados en 5 mundos (3 niveles por mundo), diseñados para sesiones cortas de 5 a 10 minutos. Es importante priorizar siempre la precisión (90–95%) sobre la velocidad; la rapidez llega sola cuando los dedos automatizan el movimiento.

| Mundo | Niveles | Teclas que se introducen | Objetivo pedagógico |
|:--|:--|:--|:--|
| 1. La base (Fila guía) | 1 – 3 | A S D F · J K L Ñ · G H y Espacio | Posición de descanso (índices en F y J) sin mirar el teclado. Combinaciones simples y sílabas. |
| 2. Fila superior | 4 – 6 | Q W E R T · Y U I O P | Aquí ya aparecen vocales y consonantes suficientes para teclear palabras reales en español, lo que dispara la motivación. |
| 3. Fila inferior | 7 – 9 | Z X C V B · N M , . - | Completar el alfabeto y empezar a escribir frases cortas con sentido. |
| 4. Mayúsculas y tildes | 10 – 12 | Shift izq./der., tildes (á é í ó ú), ¿ ? ¡ ! | Uso cruzado del Shift (mano contraria a la letra) y escritura correcta en español. |
| 5. Maestría | 13 – 15 | Frases completas, párrafos cortos y fila numérica | Fluidez, ritmo constante y velocidad progresiva. (Los números conviene dejarlos para el final porque las manos pequeñas llegan peor). |

### Cómo convertirlo en un juego de verdad

La clave para que quiera volver cada día es que teclear sea el «mando» del juego, no un examen con texto plano:

- Teclado virtual con código de colores por dedo: cada dedo tiene un color (por ejemplo, índices azul, corazón verde, anular naranja, meñique morado) y las teclas en pantalla llevan el mismo color. Así mira la pantalla y no sus manos.
- Mecánicas arcade que funcionan muy bien:
  - Defensa / Lluvia: caen globos, meteoritos o burbujas con letras o palabras; al teclearlas explotan antes de tocar el suelo.
  - Carrera o aventura: un personaje (un animal, un mago, un coche) corre por un escenario; cada acierto lo hace avanzar y las rachas sin fallo activan un «turbo».
  - Jefes de mundo: al terminar cada bloque de 3 niveles, aparece un «jefe» (un dragón, un robot) al que hay que vencer tecleando una secuencia de palabras de ese mundo.
- Recompensas y personalización: con las estrellas que gana por precisión, desbloquea skins para su personaje, nuevos fondos (espacio, bosque, fondo marino) o sonidos de teclado divertidos.
- Diseño sin frustración: evita contadores de tiempo agresivos o pantallas de Game Over en los primeros mundos. Funciona mucho mejor un sistema de rachas (combos) y repetir automáticamente las 2 o 3 teclas en las que más tropieza de forma sutil en la siguiente partida.
