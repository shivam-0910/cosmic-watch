import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const sessionId = request.cookies.get('auth_session')?.value;
  const { pathname } = request.nextUrl;

  // List of protected routes
  const protectedRoutes = ['/', '/asteroids', '/visualizer'];
  const authRoutes = ['/auth/login', '/auth/signup'];

  // Check if current route is protected or auth
  const isProtectedRoute = protectedRoutes.includes(pathname);
  const isAuthRoute = authRoutes.some(route => pathname === route);

  // If no session and trying to access protected route, redirect to login
  if (isProtectedRoute && !sessionId) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  // If has session and trying to access auth routes, redirect to dashboard
  if (isAuthRoute && sessionId) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
