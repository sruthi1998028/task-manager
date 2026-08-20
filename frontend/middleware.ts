import { NextRequest, NextResponse } from 'next/server';

// Route protection at the edge: reads the auth cookie mirror of the Zustand
// store (set alongside localStorage) so protected pages never flash before
// redirecting an unauthenticated user.
const PROTECTED_PREFIXES = ['/dashboard'];
const AUTH_PAGES = ['/login', '/register'];

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value;
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isAuthPage = AUTH_PAGES.some((p) => pathname.startsWith(p));

  if (isProtected && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  if (isAuthPage && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register'],
};
