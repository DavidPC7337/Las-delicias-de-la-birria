import { defineMiddleware } from "astro:middleware";
import "./lib/processGuard";
import { authMiddleware } from "./middlewares/authMiddleware";
import { roleMiddleware } from "./middlewares/rolMiddleware";

const publicRoutes = [
  "/",
  "/login",
  "/register",
  "/about",
  "/menu",
  "/combos",
  "/promociones",
];

const publicApiRoutes = [
  "/api/menu",
  "/api/sucursales",
  "/api/payment/info",
  "/api/promociones",
  "/api/combos",
];

const protectedRoutes: {
  pattern: RegExp;
  requireAccountType?: "user" | "client";
  allowedRoles?: string[];
}[] = [
  { pattern: /^\/dashboard$/, requireAccountType: "user", allowedRoles: ["Administrador"] },
  { pattern: /^\/waiter$/, requireAccountType: "user", allowedRoles: ["Mesero", "Administrador"] },
  { pattern: /^\/cocina$/, requireAccountType: "user", allowedRoles: ["Cocinero Comida", "Cocinero Bebidas", "Administrador"] },
  { pattern: /^\/client$/, requireAccountType: "client" },
];

const setSecurityHeaders = (response: Response) => {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("X-XSS-Protection", "0");
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains"
  );
  response.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://res.cloudinary.com https://*.cloudinary.com; connect-src 'self' https://res.cloudinary.com https://api.cloudinary.com https://nominatim.openstreetmap.org; frame-src https://maps.google.com https://www.google.com; frame-ancestors 'none'"
  );
};

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = new URL(context.request.url);

  if (pathname.startsWith("/api/")) {
    if (publicApiRoutes.some((route) => pathname.startsWith(route))) {
      const response = await next();
      setSecurityHeaders(response);
      if (!response.headers.has("Cache-Control")) {
        response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=120");
      }
      return response;
    }
    const response = await next();
    setSecurityHeaders(response);
    return response;
  }

  if (pathname.startsWith("/fonts/") || pathname.match(/\.(woff2?|ttf|eot|ico|webp|png|jpg|jpeg|gif|svg)$/)) {
    const response = await next();
    setSecurityHeaders(response);
    if (!response.headers.has("Cache-Control")) {
      response.headers.set("Cache-Control", "public, max-age=31536000, immutable");
    }
    return response;
  }

  if (publicRoutes.includes(pathname)) {
    const response = await next();
    setSecurityHeaders(response);
    if (!response.headers.has("Cache-Control")) {
      response.headers.set("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    }
    return response;
  }

  const route = protectedRoutes.find((r) => r.pattern.test(pathname));
  if (!route) {
    const response = await next();
    setSecurityHeaders(response);
    return response;
  }

  const auth = authMiddleware(context.request);
  if (!auth.valid) {
    return context.redirect("/login");
  }

  if (route.requireAccountType && auth.payload.accountType !== route.requireAccountType) {
    return context.redirect("/login");
  }

  if (route.allowedRoles && route.allowedRoles.length > 0) {
    if (!roleMiddleware(auth.payload, route.allowedRoles)) {
      return context.redirect("/login");
    }
  }

  const response = await next();
  setSecurityHeaders(response);
  return response;
});
