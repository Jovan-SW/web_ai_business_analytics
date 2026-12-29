import { auth } from "@/lib/neon/auth-server";

/**
 * Next.js 16 Proxy (`proxy.ts`) for Neon Auth:
 *  - Exchanges the cross-domain OAuth `?neon_auth_session_verifier=...` callback
 *    (e.g. Google Sign-In) + `session_challenge` cookie into first-party
 *    `__Secure-neon-auth.session_token` & `local.session_data` cookies.
 *  - Refreshes cached session cookies before Server Components render.
 *  - Protects non-public app routes (like `/onboarding`) and redirects unauthenticated
 *    visitors to `/sign-in`.
 *
 * API routes (`/api/*`) are excluded from the matcher so auth handlers stay direct
 * and application APIs return JSON 401 responses rather than 307 redirects.
 */
export default auth.middleware({
  loginUrl: "/sign-in",
  publicRoutes: ["/", "/sign-up"],
});

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest|sw.js|images/|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|map|webmanifest)$).*)",
  ],
};
