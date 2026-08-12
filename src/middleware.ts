import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Protect /teacher/dashboard and its sub-routes
  if (path.startsWith('/teacher/dashboard')) {
    const authCookie = request.cookies.get('teacher_auth');
    
    if (!authCookie || authCookie.value !== 'authenticated') {
      return NextResponse.redirect(new URL('/teacher/login', request.url));
    }
  }

  // Redirect /teacher to /teacher/dashboard
  if (path === '/teacher') {
    return NextResponse.redirect(new URL('/teacher/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/teacher', '/teacher/dashboard/:path*'],
};
