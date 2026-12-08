# language: es
@F-PUL @tipo:flujo
Característica: Pulsaciones
  Se valida el carácter escrito (event.key del navegador). La tilde y la diéresis son
  teclas muertas: llega "Dead" y después el carácter compuesto; lo que llega tras una
  tecla muerta y no es un carácter compuesto es un fallo. Un fallo no avanza el texto:
  hay que escribir el carácter correcto, sin borrar. Con el bloqueo de mayúsculas
  activo no cuenta ninguna tecla.

  @PUL-001
  Escenario: Un acierto avanza el texto
    Dado el texto "sala"
    Cuando pulsa la tecla "s"
    Entonces la posición es "1", con "1" aciertos en "1" pulsaciones

  @PUL-002
  Escenario: Un fallo no avanza el texto, pero cuenta como pulsación
    Dado el texto "sala"
    Cuando pulsa la tecla "d"
    Entonces la posición es "0", con "0" aciertos en "1" pulsaciones

  @PUL-003
  Escenario: Tras un fallo hay que escribir el carácter correcto
    Dado el texto "sala"
    Cuando pulsa estas teclas
      | tecla |
      | s     |
      | d     |
      | a     |
    Entonces la posición es "2", con "2" aciertos en "3" pulsaciones
    Y la partida no está terminada

  @PUL-004
  Escenario: La partida termina al escribir el último carácter
    Dado el texto "ñaña"
    Cuando pulsa estas teclas
      | tecla |
      | ñ     |
      | a     |
      | ñ     |
      | a     |
    Entonces la partida está terminada con "4" aciertos en "4" pulsaciones

  @PUL-005
  Escenario: Las mayúsculas cuentan
    Dado el texto "Sala"
    Cuando pulsa la tecla "s"
    Entonces la posición es "0", con "0" aciertos en "1" pulsaciones

  @PUL-006
  Escenario: La tilde y la vocal son una sola pulsación correcta
    Dado el texto "más"
    Cuando pulsa estas teclas
      | tecla |
      | m     |
      | Dead  |
      | á     |
    Entonces la posición es "2", con "2" aciertos en "2" pulsaciones

  @PUL-007
  Escenario: La vocal sin tilde donde la lleva es un fallo
    Dado el texto "más"
    Cuando pulsa estas teclas
      | tecla |
      | m     |
      | a     |
    Entonces la posición es "1", con "1" aciertos en "2" pulsaciones

  @PUL-008
  Escenario: Una tilde ante una letra que no la admite es un fallo
    Dado el texto "sala"
    Cuando pulsa estas teclas
      | tecla |
      | Dead  |
      | s     |
    Entonces la posición es "0", con "0" aciertos en "1" pulsaciones

  @PUL-009
  Escenario: La diéresis, con Mayúsculas, es una sola pulsación correcta
    Dado el texto "ü"
    Cuando pulsa estas teclas
      | tecla |
      | Shift |
      | Dead  |
      | ü     |
    Entonces la partida está terminada con "1" aciertos en "1" pulsaciones

  @PUL-010
  Escenario: Las teclas de control no cuentan
    Dado el texto "sala"
    Cuando pulsa estas teclas
      | tecla     |
      | Shift     |
      | Control   |
      | Alt       |
      | AltGraph  |
      | Meta      |
      | CapsLock  |
      | Tab       |
      | Enter     |
      | Escape    |
      | Backspace |
      | ArrowLeft |
      | s         |
    Entonces la posición es "1", con "1" aciertos en "1" pulsaciones

  @PUL-011
  Escenario: Con el bloqueo de mayúsculas activo se avisa y no cuenta ni una tecla correcta
    Dado el texto "Sala"
    Y el bloqueo de mayúsculas activo
    Cuando pulsa la tecla "S"
    Entonces se avisa con el código "BLOQUEO_MAYUSCULAS"
    Y la posición es "0", con "0" aciertos en "0" pulsaciones

  @PUL-012
  Escenario: Una tecla muerta ante un espacio es un fallo
    Dado el texto "s"
    Cuando pulsa estas teclas
      | tecla |
      | Dead  |
      | " "   |
    Entonces la posición es "0", con "0" aciertos en "1" pulsaciones

  @PUL-013
  Escenario: Dos tildes seguidas dejan la tilde pendiente
    Dado el texto "más"
    Cuando pulsa estas teclas
      | tecla |
      | m     |
      | Dead  |
      | Dead  |
      | á     |
    Entonces la posición es "2", con "2" aciertos en "2" pulsaciones
