export const es = {
  meta: { description: 'Aprende a escribir con todos los dedos en el teclado español, jugando.' },
  common: { appName: 'Teclea', otherLang: 'English', otherLangCode: 'en', signOut: 'Salir', back: 'Volver' },
  home: {
    tagline: 'Aprende a escribir con todos los dedos en el teclado español, jugando.',
    forKids: 'Para niñas y niños de 8 a 12 años: la ñ, las tildes y los signos ¿ ¡ desde el primer día.',
    demo: 'Probar sin registrarse',
    demoHint: 'Entra en una familia de ejemplo. Lo que juegues se borra después.',
    signIn: 'Entrar',
    signUp: 'Crear una cuenta de familia',
  },
  signIn: {
    title: 'Entrar',
    email: 'Correo electrónico',
    password: 'Contraseña',
    submit: 'Entrar',
    noAccount: '¿No tienes cuenta?',
    verified: 'Correo confirmado. Ya puedes entrar.',
    errors: {
      INVALID_CREDENTIALS: 'El correo o la contraseña no son correctos.',
      EMAIL_NOT_VERIFIED: 'Antes de entrar, confirma tu correo con el enlace que te enviamos. Te lo hemos vuelto a mandar.',
      UNAVAILABLE: 'No podemos conectar ahora mismo. Inténtalo de nuevo en un momento.',
    },
  },
  signUp: {
    title: 'Crear una cuenta de familia',
    intro: 'La cuenta es del adulto. Las niñas y los niños no necesitan correo ni contraseña: después crearás su perfil con un alias.',
    email: 'Tu correo electrónico',
    password: 'Contraseña (12 caracteres o más)',
    submit: 'Crear la cuenta',
    haveAccount: '¿Ya tienes cuenta?',
    sent: 'Te hemos enviado un correo. Abre el enlace para confirmar tu dirección y después entra.',
    errors: {
      PASSWORD_TOO_SHORT: 'La contraseña tiene que tener al menos 12 caracteres.',
      INVALID_EMAIL: 'Ese correo no parece válido.',
      UNAVAILABLE: 'No podemos conectar ahora mismo. Inténtalo de nuevo en un momento.',
    },
  },
  family: { title: 'Tu familia', signedInAs: 'Has entrado como' },
}

export type Messages = typeof es
