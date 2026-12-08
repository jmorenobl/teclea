# language: es
@F-FAM @tipo:crud
Característica: Familia y perfiles
  Una familia es una cuenta de adulto; cada perfil de niño cuelga de ella. Nadie ve
  los perfiles ni el progreso de otra familia. El alias va de 1 a 20 caracteres, sin
  los espacios de alrededor, y no se repite en la familia (sin distinguir mayúsculas).
  El avatar es uno del conjunto fijo. Crear un perfil exige el consentimiento del
  adulto, que se guarda con la versión del texto aceptado. Como mucho, 6 perfiles.

  @FAM-001
  Escenario: Un adulto crea un perfil y lo ve en su familia
    Dado que "Marta" ha iniciado sesión
    Cuando crea el perfil "Lucía" con el avatar "zorro" y su consentimiento
    Entonces los perfiles de su familia son "Lucía"

  @FAM-002
  Escenario: Sin consentimiento no se crea el perfil
    Dado que "Marta" ha iniciado sesión
    Cuando crea el perfil "Lucía" con el avatar "zorro" sin su consentimiento
    Entonces se rechaza con el código "SIN_CONSENTIMIENTO"
    Y los perfiles de su familia son ""

  @FAM-003
  Escenario: El consentimiento guarda quién lo dio y qué versión del texto
    Dado que "Marta" ha iniciado sesión
    Y que la versión vigente del texto de consentimiento es "2026-12"
    Cuando crea el perfil "Lucía" con el avatar "zorro" y su consentimiento
    Entonces el consentimiento del perfil "Lucía" es de "Marta" con la versión "2026-12"

  @FAM-004
  Escenario: El alias se guarda sin los espacios de alrededor
    Dado que "Marta" ha iniciado sesión
    Cuando crea el perfil "  Lucía  " con el avatar "zorro" y su consentimiento
    Entonces los perfiles de su familia son "Lucía"

  @FAM-005
  Escenario: Los límites del alias
    Dado que "Marta" ha iniciado sesión
    Cuando intenta crear con el avatar "zorro" y su consentimiento estos perfiles
      | alias                 | resultado   |
      | ""                    | ALIAS_VACIO |
      | "   "                 | ALIAS_VACIO |
      | A                     | creado      |
      | Abcdefghijklmnopqrst  | creado      |
      | Abcdefghijklmnopqrstu | ALIAS_LARGO |
    Entonces cada uno tiene el resultado de su fila

  @FAM-006
  Escenario: Un alias no se repite en la familia, aunque cambien las mayúsculas
    Dado que "Marta" ha iniciado sesión
    Y que su familia tiene los perfiles "Lucía"
    Cuando crea el perfil "lucía" con el avatar "buho" y su consentimiento
    Entonces se rechaza con el código "ALIAS_REPETIDO"
    Y los perfiles de su familia son "Lucía"

  @FAM-007
  Escenario: Otra familia puede usar el mismo alias
    Dado que la familia de "Marta" tiene los perfiles "Lucía"
    Y que "Rosa" ha iniciado sesión
    Cuando crea el perfil "Lucía" con el avatar "buho" y su consentimiento
    Entonces los perfiles de su familia son "Lucía"

  @FAM-008
  Escenario: Un avatar que no existe se rechaza
    Dado que "Marta" ha iniciado sesión
    Cuando crea el perfil "Lucía" con el avatar "foto-de-lucia" y su consentimiento
    Entonces se rechaza con el código "AVATAR_DESCONOCIDO"

  @FAM-009
  Escenario: Como mucho seis perfiles por familia
    Dado que "Marta" ha iniciado sesión
    Y que su familia tiene los perfiles "Ana, Bea, Carlos, Dani, Elena"
    Cuando intenta crear con el avatar "zorro" y su consentimiento estos perfiles
      | alias  | resultado       |
      | Fran   | creado          |
      | Gloria | LIMITE_PERFILES |
    Entonces cada uno tiene el resultado de su fila

  @FAM-010
  Escenario: Otra familia no ve los perfiles
    Dado que la familia de "Marta" tiene los perfiles "Lucía, Pablo"
    Y que "Rosa" ha iniciado sesión
    Cuando consulta los perfiles de su familia
    Entonces los perfiles de su familia son ""

  @FAM-011
  Escenario: Otra familia no puede leer el progreso de un perfil ajeno
    Dado que la familia de "Marta" tiene los perfiles "Lucía"
    Y que "Rosa" ha iniciado sesión
    Cuando consulta el progreso del perfil "Lucía" de "Marta"
    Entonces se rechaza con el código "PERFIL_NO_ENCONTRADO"

  @FAM-012
  Escenario: Sin sesión no se ve ningún perfil
    Dado que la familia de "Marta" tiene los perfiles "Lucía"
    Y que nadie ha iniciado sesión
    Cuando consulta los perfiles de su familia
    Entonces se rechaza con el código "SIN_SESION"

  @FAM-013
  Escenario: Al acabar una partida se guarda su resultado en el perfil
    Dado que "Marta" ha iniciado sesión
    Y que su familia tiene los perfiles "Lucía"
    Cuando "Lucía" termina el nivel "1-1" con "186" aciertos en "200" pulsaciones y "120" segundos
    Entonces la mejor marca de "Lucía" en el nivel "1-1" es "2" estrellas
    Y los niveles abiertos de "Lucía" son "1-1, 1-2"

  @FAM-014
  Escenario: El progreso de dos hermanos no se mezcla
    Dado que "Marta" ha iniciado sesión
    Y que su familia tiene los perfiles "Lucía, Pablo"
    Cuando "Lucía" termina el nivel "1-1" con "186" aciertos en "200" pulsaciones y "120" segundos
    Entonces los niveles abiertos de "Lucía" son "1-1, 1-2"
    Y los niveles abiertos de "Pablo" son "1-1"

  @FAM-015
  Escenario: Borrar un perfil borra todo su progreso
    Dado que "Marta" ha iniciado sesión
    Y que su familia tiene los perfiles "Lucía, Pablo"
    Y que "Lucía" ha jugado "3" partidas y "Pablo" "2"
    Cuando borra el perfil "Lucía"
    Entonces los perfiles de su familia son "Pablo"
    Y en la base quedan "0" partidas de "Lucía" y "2" de "Pablo"

  @FAM-016
  Escenario: El adulto descarga los datos de su familia
    Dado que "Marta" ha iniciado sesión
    Y que su familia tiene los perfiles "Lucía, Pablo"
    Y que "Lucía" ha jugado "3" partidas y "Pablo" "2"
    Cuando descarga los datos de su familia
    Entonces la descarga tiene "2" perfiles, "5" partidas y "2" consentimientos

  @FAM-017
  Escenario: El límite diario se fija por perfil
    Dado que "Marta" ha iniciado sesión
    Y que su familia tiene los perfiles "Lucía, Pablo"
    Cuando fija un límite diario de "15" minutos para "Lucía"
    Entonces el límite diario de "Lucía" es de "15" minutos
    Y "Pablo" no tiene límite diario
