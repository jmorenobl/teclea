# language: es
@F-RAC @tipo:flujo
Característica: Rachas
  Racha de aciertos: aciertos seguidos en la partida; un fallo la corta y las teclas
  que no cuentan no la tocan. Con 10 o más, el personaje va en turbo.
  Racha de días: días seguidos con al menos una partida terminada, en fechas locales.
  Si hoy aún no hay partida terminada, la racha llega hasta ayer.

  @RAC-001
  Escenario: Cada acierto alarga la racha
    Dado el texto "falda sala hada"
    Cuando escribe bien los primeros "9" caracteres
    Entonces la racha es "9" y no va en turbo

  @RAC-002
  Escenario: Con diez aciertos seguidos va en turbo
    Dado el texto "falda sala hada"
    Cuando escribe bien los primeros "10" caracteres
    Entonces la racha es "10" y va en turbo

  @RAC-003
  Escenario: Un fallo corta la racha y quita el turbo
    Dado el texto "falda sala hada"
    Cuando escribe bien los primeros "10" caracteres
    Y después pulsa la tecla "x"
    Entonces la racha es "0" y no va en turbo

  @RAC-004
  Escenario: Las teclas que no cuentan no cortan la racha
    Dado el texto "falda sala hada"
    Cuando escribe bien los primeros "10" caracteres
    Y después pulsa la tecla "Shift"
    Entonces la racha es "10" y va en turbo

  @RAC-005
  Escenario: Días seguidos con una partida terminada
    Dadas estas partidas
      | fecha      | terminada |
      | 2026-12-07 | sí        |
      | 2026-12-08 | sí        |
      | 2026-12-09 | sí        |
    Cuando se consulta la racha de días el "2026-12-09"
    Entonces la racha de días es "3"

  @RAC-006
  Escenario: Un día sin partida corta la racha
    Dadas estas partidas
      | fecha      | terminada |
      | 2026-12-05 | sí        |
      | 2026-12-06 | sí        |
      | 2026-12-08 | sí        |
      | 2026-12-09 | sí        |
    Cuando se consulta la racha de días el "2026-12-09"
    Entonces la racha de días es "2"

  @RAC-007
  Escenario: Si hoy aún no hay partida, la racha llega hasta ayer
    Dadas estas partidas
      | fecha      | terminada |
      | 2026-12-07 | sí        |
      | 2026-12-08 | sí        |
    Cuando se consulta la racha de días el "2026-12-09"
    Entonces la racha de días es "2"

  @RAC-008
  Escenario: Un día entero sin partida deja la racha en cero
    Dadas estas partidas
      | fecha      | terminada |
      | 2026-12-07 | sí        |
      | 2026-12-08 | sí        |
    Cuando se consulta la racha de días el "2026-12-10"
    Entonces la racha de días es "0"

  @RAC-009
  Escenario: Una partida sin terminar no cuenta para la racha de días
    Dadas estas partidas
      | fecha      | terminada |
      | 2026-12-07 | sí        |
      | 2026-12-08 | no        |
      | 2026-12-09 | sí        |
    Cuando se consulta la racha de días el "2026-12-09"
    Entonces la racha de días es "1"
