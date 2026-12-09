# Pendientes y comprobaciones a mano

Lo provisional que queda por decidir con la usuaria real y lo que un test automático no
comprueba. Se va tachando al probarlo.

## Provisional, a elegir con Lucía

| Qué | Cómo está ahora | Dónde |
|:--|:--|:--|
| Personaje | Una tecla azul con ojos que corre hacia una bandera; da saltitos en turbo | `src/ui/Runner.tsx` |
| Mundo | Sin ambientación: pista y bandera | `src/ui/Runner.tsx` |
| Recompensa al vencer al jefe | Ninguna aún, más allá de las estrellas y abrir el mundo siguiente | — |
| Palabras de los mundos 1 a 3 | Una lista de partida para 4.º de primaria | `src/content/levels.ts` |
| Palabras por partida | 12 en los niveles, 16 en el jefe | `src/content/levels.ts` |
| Mundos 4 a 6 | Sin contenido: el progreso los conoce, pero no tienen palabras | `src/content/levels.ts` |
| Colores de los dedos | Lila (pulgar), azul (índice), verde (corazón), amarillo (anular), rosa (meñique), los mismos en las dos manos | `src/app/globals.css` |
| Texto del consentimiento | Una frase propuesta (versión `2026-12`): que lo revise la persona antes de abrirlo a familias reales | `src/i18n/messages/es.ts` (`family.consent`) |
| Avatares | 8 animales con su emoji, del conjunto fijo del núcleo | `src/ui/` |
| Sonidos | Tonos cortos generados con Web Audio | `src/ui/sound.ts` |

## Comprobaciones a mano

En el ordenador de casa (Linux, teclado español), en Chromium y en Firefox:

- [ ] La tilde: «´» y después «a» escribe «á» y cuenta como un acierto.
- [ ] La diéresis: Mayúsculas + «´» y después «u» escribe «ü».
- [ ] La tilde ante una consonante cuenta como fallo y no deja nada escrito.
- [ ] Con el bloqueo de mayúsculas activo sale el aviso y las teclas no cuentan.
- [ ] El espacio no hace bajar la página; el apóstrofo y la barra no abren la búsqueda rápida de Firefox.
- [ ] Tab sale de la zona de juego (no queda atrapado el foco).
- [ ] El sonido se apaga y sigue apagado al volver a entrar.
- [ ] Con «reducir movimiento» del sistema, no hay animaciones.
- [ ] Instalada como app: se abre a pantalla completa y con su icono.
- [ ] Lucía entiende sin ayuda qué dedo toca (color y nombre del dedo).
