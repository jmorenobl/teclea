# language: es
@F-PRO @tipo:flujo
Característica: Progreso por niveles y mundos
  Seis mundos; cada uno con tres niveles y un jefe, que se supera como un nivel.
  El nivel siguiente se abre al superar el anterior; el jefe, al superar los tres
  niveles; el mundo siguiente, al vencer al jefe. Un nivel puede tener un objetivo
  de velocidad: si lo tiene, hay que alcanzarlo además de la precisión.
  Velocidad: aciertos entre cinco por minuto; se compara sin redondear y se muestra
  redondeada hacia abajo.

  @PRO-001
  Escenario: Al empezar solo está abierto el primer nivel
    Dado que ha superado los niveles ""
    Cuando se consultan los niveles abiertos
    Entonces los niveles abiertos son "1-1"

  @PRO-002
  Escenario: Superar un nivel abre el siguiente
    Dado que ha superado los niveles "1-1"
    Cuando supera el nivel "1-2"
    Entonces los niveles abiertos son "1-1, 1-2, 1-3"

  @PRO-003
  Escenario: No superar un nivel no abre el siguiente
    Dado que ha superado los niveles "1-1"
    Cuando no supera el nivel "1-2"
    Entonces los niveles abiertos son "1-1, 1-2"

  @PRO-004
  Escenario: El jefe se abre al superar los tres niveles del mundo
    Dado que ha superado los niveles "1-1, 1-2"
    Cuando supera el nivel "1-3"
    Entonces los niveles abiertos son "1-1, 1-2, 1-3, 1-jefe"

  @PRO-005
  Escenario: Vencer al jefe abre el mundo siguiente
    Dado que ha superado los niveles "1-1, 1-2, 1-3"
    Cuando supera el nivel "1-jefe"
    Entonces los niveles abiertos son "1-1, 1-2, 1-3, 1-jefe, 2-1"
    Y el juego no está completado

  @PRO-006
  Escenario: Fallar un nivel ya superado no cierra nada
    Dado que ha superado los niveles "1-1, 1-2"
    Cuando no supera el nivel "1-1"
    Entonces los niveles abiertos son "1-1, 1-2, 1-3"

  @PRO-007
  Escenario: La velocidad son aciertos entre cinco por minuto
    Dada una partida con "104" aciertos en "120" segundos
    Cuando se calcula su velocidad
    Entonces la velocidad es "10" ppm

  @PRO-008
  Escenario: Sin objetivo de velocidad, la velocidad no cuenta
    Dado un nivel sin objetivo de velocidad
    Cuando termina una partida con "190" aciertos en "200" pulsaciones y "300" segundos
    Entonces el nivel está superado

  @PRO-009
  Escenario: Con objetivo de velocidad hay que alcanzarlo, además de la precisión
    Dado un nivel con objetivo de "10" ppm
    Cuando se calculan en ese nivel los resultados de estas partidas
      | aciertos | pulsaciones | segundos | superado |
      | 190      | 200         | 228      | sí       |
      | 190      | 200         | 229      | no       |
      | 179      | 200         | 60       | no       |
    Entonces cada una tiene su resultado de la fila

  @PRO-010
  Escenario: Vencer al último jefe completa el juego
    Dado que ha superado todos los niveles salvo "6-jefe"
    Cuando supera el nivel "6-jefe"
    Entonces el juego está completado con "24" niveles abiertos

  @PRO-011
  Escenario: Un nivel que no existe se rechaza
    Dado que ha superado los niveles "1-1"
    Cuando supera el nivel "7-1"
    Entonces se rechaza con el código "NIVEL_DESCONOCIDO"

  @PRO-012
  Escenario: Un nivel aún cerrado no se puede superar
    Dado que ha superado los niveles "1-1"
    Cuando supera el nivel "1-3"
    Entonces se rechaza con el código "NIVEL_CERRADO"
