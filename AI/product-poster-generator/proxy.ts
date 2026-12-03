import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const isAuthRoute = req.nextUrl.pathname.startsWith('/login');

  if (!req.auth && !isAuthRoute) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (req.auth && isAuthRoute) {
    return NextResponse.redirect(new URL('/', req.url));
  }
});

export const config = {
  matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
