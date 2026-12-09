import type { Messages } from './es.ts'

export const en: Messages = {
  meta: { description: 'Learn to touch-type on the Spanish keyboard, by playing.' },
  common: { appName: 'Teclea', otherLang: 'Español', otherLangCode: 'es', signOut: 'Sign out', back: 'Back' },
  home: {
    tagline: 'Learn to touch-type on the Spanish keyboard, by playing.',
    forKids: 'For children aged 8 to 12: ñ, accents and the ¿ ¡ signs from day one.',
    demo: 'Try it without signing up',
    demoHint: 'Enter a sample family. Whatever you play is wiped afterwards.',
    signIn: 'Sign in',
    signUp: 'Create a family account',
  },
  signIn: {
    title: 'Sign in',
    email: 'Email',
    password: 'Password',
    submit: 'Sign in',
    noAccount: 'No account yet?',
    verified: 'Email confirmed. You can sign in now.',
    errors: {
      INVALID_CREDENTIALS: 'The email or the password is not right.',
      EMAIL_NOT_VERIFIED: 'Please confirm your email with the link we sent before signing in. We have sent it again.',
      UNAVAILABLE: 'We cannot connect right now. Please try again in a moment.',
    },
  },
  signUp: {
    title: 'Create a family account',
    intro: 'The account belongs to the adult. Children need no email or password: you will create their profile with a nickname afterwards.',
    email: 'Your email',
    password: 'Password (12 characters or more)',
    submit: 'Create the account',
    haveAccount: 'Already have an account?',
    sent: 'We have sent you an email. Open the link to confirm your address, then sign in.',
    errors: {
      PASSWORD_TOO_SHORT: 'The password must be at least 12 characters long.',
      INVALID_EMAIL: 'That email does not look valid.',
      UNAVAILABLE: 'We cannot connect right now. Please try again in a moment.',
    },
  },
  family: { title: 'Your family', signedInAs: 'Signed in as' },
}
