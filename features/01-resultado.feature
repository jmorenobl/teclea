# language: es
@F-RES @tipo:flujo
Característica: Resultado de una partida
  La precisión cuenta todos los intentos. Los umbrales se comparan sin redondear;
  la precisión que se muestra es el porcentaje entero, redondeado hacia abajo.

  @RES-001
  Escenario: La precisión es aciertos entre pulsaciones
    Dada una partida con "48" aciertos en "50" pulsaciones
    Cuando se calcula su resultado
    Entonces la precisión es "96" %

  @RES-002
  Escenario: Superar el nivel y estrellas según la precisión
    Cuando se calculan los resultados de estas partidas
      | aciertos | pulsaciones | precisión | superado | estrellas |
      | 179      | 200         | 89        | no       | 0         |
      | 180      | 200         | 90        | sí       | 1         |
      | 185      | 200         | 92        | sí       | 1         |
      | 186      | 200         | 93        | sí       | 2         |
      | 193      | 200         | 96        | sí       | 2         |
      | 194      | 200         | 97        | sí       | 3         |
      | 200      | 200         | 100       | sí       | 3         |
    Entonces cada una tiene el resultado de su fila

  @RES-003
  Escenario: Se guarda la mejor marca del nivel
    Dado que la mejor marca del nivel es "3" estrellas
    Cuando termina una partida del nivel con "2" estrellas
    Entonces la mejor marca del nivel sigue siendo "3" estrellas

  @RES-004
  Escenario: Una marca mejor sustituye a la anterior
    Dado que la mejor marca del nivel es "2" estrellas
    Cuando termina una partida del nivel con "3" estrellas
    Entonces la mejor marca del nivel es "3" estrellas

  @RES-005
  Escenario: Una partida sin pulsaciones no tiene resultado
    Dada una partida con "0" aciertos en "0" pulsaciones
    Cuando se calcula su resultado
    Entonces se rechaza con el código "PARTIDA_VACIA"
