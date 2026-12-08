# language: es
@F-REP @tipo:flujo
Característica: Repaso de las teclas débiles
  Por perfil se cuentan, de cada carácter, aciertos y fallos; un fallo cuenta para el
  carácter que tocaba escribir. Una tecla es débil con al menos 10 intentos y menos
  del 90 % de precisión. Son débiles las 3 peores como mucho, de peor a mejor; a igual
  precisión, antes la de más fallos y después por orden alfabético. En la partida
  siguiente, la mitad de las palabras (hacia abajo) llevan una tecla débil y el resto
  no, sin anunciarlo.

  @REP-001
  Escenario: Un fallo cuenta para el carácter que tocaba
    Dado el texto "sala"
    Cuando pulsa estas teclas
      | tecla |
      | d     |
      | s     |
    Entonces el carácter "s" tiene "1" aciertos y "1" fallos

  @REP-002
  Escenario: Las cuentas se acumulan entre partidas
    Dado que el carácter "s" lleva "5" aciertos y "1" fallos
    Y el texto "sala"
    Cuando pulsa estas teclas
      | tecla |
      | d     |
      | s     |
    Entonces el carácter "s" tiene "6" aciertos y "2" fallos

  @REP-003
  Escenario: Son débiles las tres peores con intentos suficientes y menos del 90 %
    Dadas estas cuentas por carácter
      | carácter | aciertos | fallos |
      | s        | 18       | 2      |
      | d        | 17       | 3      |
      | ñ        | 6        | 4      |
      | g        | 3        | 3      |
      | k        | 8        | 4      |
      | j        | 7        | 3      |
    Cuando se calculan las teclas débiles
    Entonces las teclas débiles son "ñ, k, j"

  @REP-004
  Escenario: A igual precisión, antes la de más fallos y después por orden alfabético
    Dadas estas cuentas por carácter
      | carácter | aciertos | fallos |
      | f        | 7        | 3      |
      | a        | 7        | 3      |
      | l        | 14       | 6      |
      | h        | 9        | 1      |
    Cuando se calculan las teclas débiles
    Entonces las teclas débiles son "l, a, f"

  @REP-005
  Escenario: Sin ninguna por debajo del 90 % no hay teclas débiles
    Dadas estas cuentas por carácter
      | carácter | aciertos | fallos |
      | s        | 9        | 1      |
      | d        | 20       | 0      |
    Cuando se calculan las teclas débiles
    Entonces las teclas débiles son ""

  @REP-006
  Escenario: La mitad de las palabras llevan una tecla débil
    Dado un nivel con las palabras "sala, hada, falda, daña, ñaña, gala"
    Y las teclas débiles "ñ"
    Cuando se prepara una partida de "10" palabras
    Entonces "5" de las "10" palabras llevan una tecla débil

  @REP-007
  Escenario: Con un número impar de palabras, la mitad hacia abajo
    Dado un nivel con las palabras "sala, hada, falda, daña, ñaña, gala"
    Y las teclas débiles "ñ"
    Cuando se prepara una partida de "9" palabras
    Entonces "4" de las "9" palabras llevan una tecla débil

  @REP-008
  Escenario: Si ninguna palabra del nivel lleva la tecla débil, la partida sale igual
    Dado un nivel con las palabras "sala, hada, falda"
    Y las teclas débiles "ñ"
    Cuando se prepara una partida de "4" palabras
    Entonces "0" de las "4" palabras llevan una tecla débil
