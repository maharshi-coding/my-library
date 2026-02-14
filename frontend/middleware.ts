import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Define public paths that don't require authentication
  const isPublicPath = path === '/auth/login' || path === '/auth/register' || path === '/login';

  // Check for auth token in cookies or localStorage
  // Note: We can't access localStorage in middleware, but we can check cookies
  const token = request.cookies.get('accessToken')?.value;

  // Redirect to login if accessing protected route without token
  if (!isPublicPath && !token) {
    // For client-side, this will be handled by the auth check in the layout
    // Just pass through for now as we're using localStorage
    return NextResponse.next();
  }

  // Redirect to dashboard if accessing auth pages while logged in
  if (isPublicPath && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/library/:path*',
    '/books/:path*',
    '/auth/:path*',
    '/login',
  ],
};
