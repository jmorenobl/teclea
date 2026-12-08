# language: es
@F-DEM @tipo:flujo
Característica: Familia de demostración
  Para el jurado del concurso: se entra sin registrarse en una familia sembrada con
  un perfil ficticio y su progreso. Usa la autenticación real. Restaurarla deja la
  familia como en la siembra. No ve nada de otras familias.

  @DEM-001
  Escenario: Se entra en la demostración sin registrarse
    Dado que nadie ha iniciado sesión
    Cuando entra en la demostración
    Entonces los perfiles de su familia son "Leo"
    Y los niveles abiertos de "Leo" son "1-1, 1-2, 1-3, 1-jefe, 2-1"

  @DEM-002
  Escenario: Restaurar la demostración borra lo jugado en ella
    Dado que ha entrado en la demostración
    Y que "Leo" termina el nivel "2-1" con "190" aciertos en "200" pulsaciones y "120" segundos
    Cuando se restaura la demostración
    Entonces los niveles abiertos de "Leo" son "1-1, 1-2, 1-3, 1-jefe, 2-1"

  @DEM-003
  Escenario: La demostración no ve otras familias
    Dado que la familia de "Marta" tiene los perfiles "Lucía"
    Y que ha entrado en la demostración
    Cuando consulta los perfiles de su familia
    Entonces los perfiles de su familia son "Leo"
