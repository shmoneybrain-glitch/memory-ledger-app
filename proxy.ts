import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/proxy-helper';

export async function proxy(request: NextRequest) {
    const { response, user } = await updateSession(request);

    const isAuthRoute = request.nextUrl.pathname.startsWith('/login');
    const isAppRoute = ['/ledger', '/timeline', '/observatory', '/vault'].some((p) =>
        request.nextUrl.pathname.startsWith(p)
    );

    if (!user && isAppRoute) {
        return NextResponse.redirect(new URL('/login', request.url));
    }
    if (user && isAuthRoute) {
        return NextResponse.redirect(new URL('/ledger', request.url));
    }

    return response;
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
