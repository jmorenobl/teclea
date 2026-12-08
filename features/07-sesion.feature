# language: es
@F-SES @tipo:flujo
Característica: Límite diario de práctica
  El adulto puede fijar un máximo de minutos al día; sin él, no hay límite. Cuenta
  lo jugado hoy (fecha local). Al llegar al límite no se empieza otra partida y el
  juego se despide; la partida en curso no se corta.

  @SES-001
  Escenario: Sin límite siempre se puede empezar
    Dado que no hay límite diario
    Y estas partidas con su duración
      | fecha      | segundos |
      | 2026-12-09 | 5400     |
    Cuando quiere empezar una partida el "2026-12-09"
    Entonces puede empezarla

  @SES-002
  Escenario: Por debajo del límite se puede empezar
    Dado un límite diario de "15" minutos
    Y estas partidas con su duración
      | fecha      | segundos |
      | 2026-12-09 | 899      |
    Cuando quiere empezar una partida el "2026-12-09"
    Entonces puede empezarla

  @SES-003
  Escenario: Al llegar al límite, el juego se despide
    Dado un límite diario de "15" minutos
    Y estas partidas con su duración
      | fecha      | segundos |
      | 2026-12-09 | 600      |
      | 2026-12-09 | 300      |
    Cuando quiere empezar una partida el "2026-12-09"
    Entonces no puede empezarla, con el código "LIMITE_DIARIO"

  @SES-004
  Escenario: Lo jugado ayer no cuenta para hoy
    Dado un límite diario de "15" minutos
    Y estas partidas con su duración
      | fecha      | segundos |
      | 2026-12-08 | 1800     |
      | 2026-12-09 | 300      |
    Cuando quiere empezar una partida el "2026-12-09"
    Entonces puede empezarla
