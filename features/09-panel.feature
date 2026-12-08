# language: es
@F-PAN @tipo:informe
Característica: Panel del adulto
  Por perfil: minutos de práctica por día (suma de segundos, hacia abajo), precisión
  y velocidad por semana (de lunes a domingo, nombrada por su lunes; sumando aciertos,
  pulsaciones y segundos de la semana), las teclas que más le cuestan (las teclas
  débiles del repaso) y el nivel en que va (el último abierto).

  @PAN-001
  Escenario: Minutos de práctica por día, también los días sin jugar
    Dado que "Lucía", de la familia de "Marta", ha jugado estas partidas
      | fecha      | segundos | aciertos | pulsaciones |
      | 2026-12-07 | 120      | 95       | 100         |
      | 2026-12-07 | 150      | 180      | 200         |
      | 2026-12-09 | 90       | 50       | 60          |
    Cuando "Marta" consulta los minutos de "Lucía" del "2026-12-07" al "2026-12-09"
    Entonces los minutos por día son
      | fecha      | minutos |
      | 2026-12-07 | 4       |
      | 2026-12-08 | 0       |
      | 2026-12-09 | 1       |

  @PAN-002
  Escenario: Precisión y velocidad por semana
    Dado que "Lucía", de la familia de "Marta", ha jugado estas partidas
      | fecha      | segundos | aciertos | pulsaciones |
      | 2026-12-07 | 120      | 95       | 100         |
      | 2026-12-07 | 150      | 180      | 200         |
      | 2026-12-09 | 90       | 50       | 60          |
      | 2026-12-14 | 60       | 90       | 100         |
    Cuando "Marta" consulta las semanas de "Lucía"
    Entonces las semanas son
      | semana     | precisión | ppm |
      | 2026-12-07 | 90        | 10  |
      | 2026-12-14 | 90        | 18  |

  @PAN-003
  Escenario: Las teclas que más le cuestan
    Dado que "Lucía", de la familia de "Marta", tiene estas cuentas por carácter
      | carácter | aciertos | fallos |
      | s        | 18       | 2      |
      | ñ        | 6        | 4      |
      | k        | 8        | 4      |
    Cuando "Marta" consulta las teclas que más le cuestan a "Lucía"
    Entonces son "ñ, k"

  @PAN-004
  Escenario: El nivel en que va
    Dado que "Lucía", de la familia de "Marta", ha superado los niveles "1-1, 1-2, 1-3"
    Cuando "Marta" consulta en qué nivel va "Lucía"
    Entonces va en el nivel "1-jefe"
