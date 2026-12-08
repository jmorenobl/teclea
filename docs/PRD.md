# PRD: Teclea

Nombre provisional. Versión 0.1, 2026-12-08.

## 1. El problema

Casi todos los tutores de mecanografía están pensados para el teclado inglés. Un niño que aprende en español se encuentra con la ñ como tecla extraña, sin tildes (o con la tecla muerta mal tratada, que «se come» la letra) y sin ¿ ¡. Los que existen en español suelen ser ejercicios de texto plano, sin juego, y no dicen al adulto cómo va el niño.

A los 9 años un niño ya puede aprender a teclear con todos los dedos: lee con soltura, sus manos llegan a todo el teclado y aguanta sesiones de 10 a 15 minutos. Si aprende mirando el teclado y con dos dedos, el vicio cuesta años quitarlo.

## 2. Para quién

| Quién | Qué quiere |
|:--|:--|
| **Lucía** (nombre ficticio; la usuaria real tiene 9 años y está en 4.º de primaria) | Jugar. Que teclear sea el mando del juego, no un examen. Ganar estrellas y cosas para su personaje |
| **Su padre o su madre** | Que aprenda bien (sin mirar, con el dedo correcto), sin pelearse. Ver cuánto practica, qué teclas le cuestan y si mejora |
| Más adelante: **un profesor** | Lo mismo para una clase. Fuera del MVP (ver §9) |

## 3. Objetivos

- **Para Lucía:** completar los 6 mundos en unas semanas de práctica corta (10–15 min al día) con al menos un 90 % de precisión.
- **Para el concurso:** una app funcionando de principio a fin en Amplify (plan Basic), con una mejora medible que contar: la precisión y la velocidad de la usuaria real, semana a semana, desde que empieza.
- **Para la persona:** probar Amplify y probar Lictor fuera de Python.

Medidas: precisión (aciertos / pulsaciones), velocidad en palabras por minuto (ppm; una palabra = 5 pulsaciones), minutos de práctica al día, estrellas por nivel.

## 4. Recorrido de uso

1. Marta (madre) entra en la web, se registra con su correo y lo confirma.
2. Acepta el tratamiento de los datos de su hija (consentimiento de quien tiene la patria potestad; ver §7) y crea el perfil «Lucía», con un alias y un avatar. Lucía no tiene correo ni contraseña.
3. Lucía, en el ordenador de casa (Linux, Chromium o Firefox, teclado español), elige su perfil y su personaje.
4. Juega el nivel 1: el teclado en pantalla le enseña qué dedo va en cada tecla, con un color por dedo, y su personaje avanza con cada acierto.
5. Termina el nivel con un 93 % de precisión: gana 2 estrellas y se abre el nivel 2.
6. Al día siguiente, el juego le repasa sin que se note las dos teclas que más falló ayer.
7. Al acabar el mundo 1 se enfrenta al jefe del mundo; al vencerlo se abre el mundo 2 y gana algo nuevo para su personaje.
8. Marta mira su panel: minutos de práctica por día, precisión y ppm por semana, teclas que más le cuestan y en qué nivel va.
9. Un segundo hijo, Pablo, tiene su propio perfil en la misma familia; sus progresos no se mezclan. Otra familia no ve nada de esta.

## 5. Contenido: 6 mundos, 3 niveles y un jefe por mundo

| Mundo | Teclas nuevas | Qué escribe |
|:--|:--|:--|
| 1. Fila guía | A S D F G · H J K L Ñ · espacio | Palabras reales desde el principio: «sala», «hada», «falda», «ñaña» |
| 2. Fila superior | Q W E R T · Y U I O P | Casi todo el español: su nombre, frases cortas |
| 3. Fila inferior | Z X C V B · N M , . - | El abecedario entero, frases con sentido |
| 4. Mayúsculas y signos | Mayúsculas con la mano contraria, ¿ ? ¡ ! | Nombres propios, preguntas, exclamaciones |
| 5. Tildes y ortografía | La tecla muerta de la tilde, á é í ó ú ü | Palabras de su curso: acentuación, b/v, h |
| 6. Números | La fila numérica | Resultados de multiplicaciones (7 × 8 = 56), fechas; al final, textos cortos a ritmo |

Los niveles son **datos** (teclas permitidas, lista de palabras o frases, objetivos), no código. Añadir o ajustar un nivel no exige programar.

## 6. Reglas

Las cifras son de partida: se ajustan probando con la usuaria real. Cada regla será uno o varios escenarios.

### Progreso
- Un nivel se supera con **≥ 90 %** de precisión. Por debajo, se repite sin castigo («¡Casi! Otra vez»).
- Estrellas por nivel: 1 estrella al superarlo, 2 con ≥ 93 %, 3 con ≥ 97 %. Se guarda la mejor marca.
- El nivel siguiente se abre al superar el anterior. El jefe se abre al superar los 3 niveles del mundo; el mundo siguiente, al vencer al jefe.
- La velocidad **no cuenta** para superar niveles en los mundos 1 a 4. En los mundos 5 y 6 hay un objetivo modesto de ppm, además de la precisión.

### Pulsaciones
- Se valida el **carácter** escrito (`event.key`) y se usa la **tecla física** (`event.code`) para iluminar la tecla y el dedo en pantalla.
- **Tecla muerta:** la tilde seguida de la vocal cuenta como una sola pulsación correcta de «á». Una tilde seguida de una letra que no la admite cuenta como fallo de esa letra.
- Un fallo no avanza el texto: hay que escribir la letra correcta (sin borrar). La precisión cuenta todos los intentos.
- Teclas de control (Mayúsculas sola, Ctrl, Alt, bloqueo de mayúsculas) no cuentan como pulsación.
- Si el bloqueo de mayúsculas está activo, se avisa y no se cuenta como fallo.

### Repaso y rachas
- Por perfil se guarda, de cada tecla, aciertos y fallos.
- Las 2 o 3 teclas con peor precisión (con un mínimo de intentos) aparecen con más frecuencia en la siguiente partida, sin anunciarlo.
- Racha: aciertos seguidos. A partir de 10 seguidos, el personaje va más rápido («turbo»). Un fallo corta la racha.
- Racha de días: días seguidos con al menos una partida completa.

### Sesión
- Partidas de 1 a 3 minutos. Sin cuenta atrás ni «Game Over» en los mundos 1 a 3.
- El adulto puede fijar un máximo de minutos al día; al llegar, el juego se despide.

### Familia y datos
- Una familia = una cuenta de adulto. Cada perfil de niño cuelga de ella. Nadie ve los perfiles de otra familia.
- El adulto puede borrar un perfil y todo su progreso, y descargar los datos.
- **Familia de demostración** para el jurado del concurso: un botón entra, sin registrarse, en una familia sembrada con un perfil ficticio y progreso de ejemplo. Usa la autenticación real; lo que se juegue en ella se borra y la familia vuelve a su estado inicial (al entrar o cada noche). No da acceso a ninguna otra familia.

## 7. Requisitos no funcionales

- **Teclado español (ISO, ES)** en Linux con Chromium y Firefox. Más adelante, otros sistemas y distribución latinoamericana.
- **Web instalable (PWA)**: icono propio y pantalla completa, sin barra de direcciones.
- **Menores y datos (RGPD y LOPDGDD, art. 7):** por debajo de 14 años el tratamiento necesita el consentimiento de quien tiene la patria potestad. Se pide al crear el perfil. El niño no da ningún dato personal: alias y avatar. Sin analítica de terceros ni publicidad.
- **Coste:** dentro del plan gratuito Basic de Amplify. El artículo del concurso debe decir cuánto cuesta mantenerla.
- **Accesibilidad:** contraste suficiente, letra grande y clara, sin depender solo del color (cada dedo, color **y** número), sonido desactivable.
- **Rendimiento:** la respuesta a cada pulsación, inmediata (sin ir al servidor). El progreso se guarda al acabar cada partida.

## 8. Tecnología

- **Despliegue:** AWS Amplify, plan Basic (hosting, Postgres, autenticación). Límites y pausa del backend: ver `docs/amplify.md`.
- **Framework:** Next.js 16.2+ con Node 24 (ver §10).
- **Juego:** teclado en SVG + CSS; animaciones con CSS o Canvas 2D (o una librería ligera); sonido con Web Audio.
- **Lógica del juego en un módulo puro** (sin DOM): precisión, estrellas, desbloqueo, repaso, tecla muerta. Es lo que construye Lictor y lo que se prueba.
- **Lictor con TypeScript:** existe el perfil `generic` (Node, TypeScript estricto, un runner con JUnit, ESLint). No hay aún ejemplo para Node, y el agente de Lictor trabaja sin `node_modules`: el primer run sale caro. Ver `~/code/lictor/docs/ideas/bootstrapping-a-project.md`, «What changes with other stacks».
- **Herramienta del concurso:** hay que demostrar que se usó la skill de Amplify del **AWS Agent Toolkit**. Ver cómo encaja con Lictor.

## 9. Fuera del MVP

- Modo clase para profesores (abriría la categoría «Social good»).
- Otras distribuciones de teclado, otros idiomas de práctica.
- Tienda, monedas o compras. Las recompensas solo se ganan jugando.
- Chat o cualquier contacto entre niños.
- App nativa (Godot, Tauri).

## 10. Decisiones

Tomadas:

| Tema | Decisión | Fecha |
|:--|:--|:--|
| Fecha de entrega | Se trabaja con el **15-1-2027** (las bases dicen también 30-1; ver `docs/hackathon.md`) | 2026-12-08 |
| Acceso del jurado | Familia de demostración (ver §6, «Familia y datos») | 2026-12-08 |
| Idioma de la interfaz | Español e inglés en menús, panel y alta. Los textos de práctica, en español. Artículo y vídeo, en inglés | 2026-12-08 |
| Licencia | MIT (las bases exigen una licencia aprobada por la OSI) | 2026-12-08 |
| Framework | **Next.js 16.2+** (App Router): Amplify lo soporta entero (i18n, `proxy.ts`, imágenes) y la documentación de sesiones en servidor está escrita para él. Ver `docs/amplify.md` | 2026-12-08 |
| Node | **24**, el mismo que corre Amplify en servidor | 2026-12-08 |
| Tests de aceptación (Lictor) | **`node:test`** con su informe JUnit, sin dependencias; TypeScript por *type stripping* de Node 24 (`erasableSyntaxOnly`). La lógica del juego, sin dependencias | 2026-12-08 |
| `tsc --strict` y ESLint | Controles de Lictor **en cada intento** (el agente recibe el fallo en el intento siguiente) | 2026-12-08 |

Abiertas:

| Tema | Opciones |
|:--|:--|
| Nombre | «Teclea» es provisional. Comprobar que no choca con una marca |
| Categoría del concurso | «Daily life enhancement» (natural) o «Social good» (con modo clase) |
| Cómo usar Lictor con TS | Probar `generic` en un proyecto vacío antes de escribir escenarios |
| Mundo y personaje | Que los elija Lucía |
| Umbrales | 90/93/97 % y ppm de los mundos 5 y 6: ajustar con la usuaria |

## 11. Riesgos

- **Plazo:** 5 semanas con Navidad. Priorizar: motor y reglas, mundos 1 a 3 completos, panel. El resto de mundos son datos.
- **Lictor con Node** inmaduro: si el bootstrap cuesta más de un par de días, la lógica se escribe con Lictor y el resto a mano.
- **Amplify recién relanzado:** límites desconocidos, y quien activa la versión nueva no puede volver a la anterior en esa cuenta. Usar una cuenta o región sin nada más.
- **Teclas muertas** se comportan distinto entre navegadores: probar en Chromium y en Firefox desde el principio.
- **Datos de una menor en público:** en el vídeo y el artículo, solo manos y alias.
