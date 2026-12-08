# language: es
@F-TEC @tipo:flujo
Característica: Teclas y dedos de cada carácter
  Teclado español (ISO). Para cada carácter, las teclas físicas (event.code) que lo
  escriben, en el orden en que se pulsan, y el dedo de cada una: I1 a I5 la mano
  izquierda, D1 a D5 la derecha; 1 es el pulgar y 5 el meñique. Mayúsculas, con la
  mano contraria a la de la letra. La tilde y la diéresis van antes de la letra.
  El espacio, con el pulgar derecho.

  @TEC-001
  Escenario: La fila guía
    Cuando se consulta cómo se escribe cada carácter
      | carácter | teclas    | dedos |
      | a        | KeyA      | I5    |
      | s        | KeyS      | I4    |
      | d        | KeyD      | I3    |
      | f        | KeyF      | I2    |
      | g        | KeyG      | I2    |
      | h        | KeyH      | D2    |
      | j        | KeyJ      | D2    |
      | k        | KeyK      | D3    |
      | l        | KeyL      | D4    |
      | ñ        | Semicolon | D5    |
      | " "      | Space     | D1    |
    Entonces cada carácter se escribe con las teclas y los dedos de su fila

  @TEC-002
  Escenario: Las filas superior e inferior
    Cuando se consulta cómo se escribe cada carácter
      | carácter | teclas    | dedos |
      | q        | KeyQ      | I5    |
      | w        | KeyW      | I4    |
      | e        | KeyE      | I3    |
      | r        | KeyR      | I2    |
      | t        | KeyT      | I2    |
      | y        | KeyY      | D2    |
      | u        | KeyU      | D2    |
      | i        | KeyI      | D3    |
      | o        | KeyO      | D4    |
      | p        | KeyP      | D5    |
      | z        | KeyZ      | I5    |
      | x        | KeyX      | I4    |
      | c        | KeyC      | I3    |
      | v        | KeyV      | I2    |
      | b        | KeyB      | I2    |
      | n        | KeyN      | D2    |
      | m        | KeyM      | D2    |
      | ,        | Comma     | D3    |
      | .        | Period    | D4    |
      | -        | Slash     | D5    |
      | ç        | Backslash | D5    |
    Entonces cada carácter se escribe con las teclas y los dedos de su fila

  @TEC-003
  Escenario: Las mayúsculas, con Mayúsculas de la mano contraria
    Cuando se consulta cómo se escribe cada carácter
      | carácter | teclas              | dedos |
      | S        | ShiftRight KeyS     | D5 I4 |
      | L        | ShiftLeft KeyL      | I5 D4 |
      | Ñ        | ShiftLeft Semicolon | I5 D5 |
    Entonces cada carácter se escribe con las teclas y los dedos de su fila

  @TEC-004
  Escenario: Las tildes y la diéresis, antes de la letra
    Cuando se consulta cómo se escribe cada carácter
      | carácter | teclas                | dedos    |
      | á        | Quote KeyA            | D5 I5    |
      | é        | Quote KeyE            | D5 I3    |
      | ú        | Quote KeyU            | D5 D2    |
      | Á        | Quote ShiftRight KeyA | D5 D5 I5 |
      | ü        | ShiftLeft Quote KeyU  | I5 D5 D2 |
    Entonces cada carácter se escribe con las teclas y los dedos de su fila

  @TEC-005
  Escenario: Los signos de pregunta y exclamación
    Cuando se consulta cómo se escribe cada carácter
      | carácter | teclas            | dedos |
      | ¿        | ShiftLeft Equal   | I5 D5 |
      | ?        | ShiftLeft Minus   | I5 D5 |
      | ¡        | Equal             | D5    |
      | !        | ShiftRight Digit1 | D5 I5 |
    Entonces cada carácter se escribe con las teclas y los dedos de su fila

  @TEC-006
  Escenario: La fila de números
    Cuando se consulta cómo se escribe cada carácter
      | carácter | teclas           | dedos |
      | 1        | Digit1           | I5    |
      | 2        | Digit2           | I4    |
      | 3        | Digit3           | I3    |
      | 4        | Digit4           | I2    |
      | 5        | Digit5           | I2    |
      | 6        | Digit6           | I2    |
      | 7        | Digit7           | D2    |
      | 8        | Digit8           | D3    |
      | 9        | Digit9           | D4    |
      | 0        | Digit0           | D5    |
      | =        | ShiftLeft Digit0 | I5 D5 |
    Entonces cada carácter se escribe con las teclas y los dedos de su fila

  @TEC-007
  Escenario: Un carácter que no está en el teclado se rechaza
    Cuando se consulta cómo se escribe el carácter "×"
    Entonces se rechaza con el código "CARACTER_SIN_TECLA"
