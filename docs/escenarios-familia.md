# Escenarios de familia, perfiles, panel y demostración (borrador)

Borrador de 2026-12-08, **aprobado tal cual por la persona el mismo día**. **No están en `features/` a propósito:** `features/` es acumulativo y el run de la lógica del juego intentaría construirlos sin el SDK ni el backend local. Pasan a `features/08-familia.feature`, `09-panel.feature` y `10-demo.feature` cuando el run del juego esté integrado y la aceptación sepa arrancar el backend (ver «Fricciones», F7 y F8, en `docs/harness-diario.md`).

Decisiones tomadas para este bloque (2026-12-08):

- Alias: de 1 a 20 caracteres, sin los espacios de alrededor, único en la familia sin distinguir mayúsculas; otra familia puede repetirlo.
- Avatar: un identificador de un conjunto fijo de dibujos; nunca una foto ni texto libre.
- Consentimiento: cada perfil guarda quién consintió, cuándo y la versión del texto aceptado.
- Como mucho 6 perfiles por familia.
- La confirmación del correo del adulto es configuración de la autenticación (`amplify.jsonc`), no un escenario.

En los escenarios, «Marta» y «Rosa» son dos adultos de familias distintas; el driver les da correos de prueba.

```gherkin
# language: es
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
```

```gherkin
# language: es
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
```

```gherkin
# language: es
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
```

Cuentas que sostienen los valores:

- **FAM-005:** las filas son vacío, solo espacios, 1 carácter, 20 caracteres (creado) y 21 (largo).
- **FAM-009:** con 5 perfiles el sexto entra y el séptimo no.
- **PAN-001:** 7-12: 120 + 150 = 270 s = 4 min. 9-12: 90 s = 1 min. El 8-12 sale con 0.
- **PAN-002:** la semana del 7-12 suma 325 aciertos de 360 (90,3 %, se muestra 90) en 360 s (325 / 5 / 6 = 10,8, se muestra 10). La del 14-12: 90 de 100 (90 %) en 60 s (18 ppm).
- **PAN-003:** `s` está al 90 %, no es débil; `ñ` (60 %) y `k` (66,7 %) sí.
- **DEM-002:** lo jugado en la demo abriría `2-2`; tras restaurar, vuelve a la siembra.
