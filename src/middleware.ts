import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const GUEST_ONLY_PATHS = ['/login', '/forgot-password'];
const AUTH_PUBLIC_PATHS = ['/login', '/forgot-password', '/reset-password', '/auth/callback'];

export async function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete('x-auth-user-id');

  let supabaseResponse = NextResponse.next({
    request: { headers: requestHeaders },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: { name: string; value: string; options: CookieOptions }[]
      ) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request: { headers: requestHeaders },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    requestHeaders.set('x-auth-user-id', user.id);
    const updatedResponse = NextResponse.next({
      request: { headers: requestHeaders },
    });
    supabaseResponse.cookies.getAll().forEach((c) => {
      updatedResponse.cookies.set(c);
    });
    supabaseResponse = updatedResponse;
  }

  const pathname = request.nextUrl.pathname;
  const isGuestOnly = GUEST_ONLY_PATHS.some((p) => pathname.startsWith(p));
  const isAuthPublic = AUTH_PUBLIC_PATHS.some((p) => pathname.startsWith(p));

  if (pathname === '/') {
    const dest = user ? '/dashboard' : '/login';
    return NextResponse.redirect(new URL(dest, request.url));
  }

  if (!user && !isAuthPublic) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (user && (isGuestOnly || pathname === '/change-password')) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_active, must_change_password')
      .eq('id', user.id)
      .maybeSingle();

    if (profile && !profile.is_active) {
      await supabase.auth.signOut();
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('error', 'Akun Anda tidak aktif. Hubungi Admin HRD.');
      return NextResponse.redirect(loginUrl);
    }

    if (profile?.must_change_password) {
      if (pathname !== '/change-password') {
        return NextResponse.redirect(new URL('/change-password', request.url));
      }
    } else {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
