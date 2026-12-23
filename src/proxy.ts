import { createServerClient } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext, withNext } from "@/lib/invite";

const PUBLIC_PATHS = ["/login", "/signup"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  // auth server unreachable: we can't tell who this is, so let the page show
  // its error screen instead of bouncing a signed-in user to login
  if (isAuthRetryableFetchError(error)) return response;

  const { pathname, search, searchParams } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.includes(pathname);

  const redirectTo = (path: string) => {
    const redirect = NextResponse.redirect(new URL(path, request.url));
    // a token refreshed above must reach the browser on redirects too
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  if (!user && pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Sesi tamat. Log masuk semula." },
      { status: 401 }
    );
  }

  if (!user && !isPublic) {
    // remember the page (an invite link, say) so login can return to it
    return redirectTo(withNext("/login", safeNext(pathname + search)));
  }

  if (user && isPublic) {
    return redirectTo(safeNext(searchParams.get("next")));
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Run on everything except Next.js internals and static assets.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|webmanifest|ico)$).*)",
  ],
};
