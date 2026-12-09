import { NextResponse, type NextRequest } from 'next/server'
import { isLang, langFromAcceptLanguage } from './i18n/config.ts'

// Sends paths without a language to the visitor's language. No authorization here:
// it is checked where the data is read.
export function proxy(request: NextRequest): NextResponse {
  const first = request.nextUrl.pathname.split('/')[1] ?? ''
  if (isLang(first)) return NextResponse.next()
  const url = request.nextUrl.clone()
  url.pathname = `/${langFromAcceptLanguage(request.headers.get('accept-language'))}${request.nextUrl.pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/((?!_next/|api/|favicon|icon|apple-icon|icons/|manifest\\.webmanifest|robots\\.txt).*)'],
}
