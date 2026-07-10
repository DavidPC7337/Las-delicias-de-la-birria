import { defineMiddleware } from "astro:middleware";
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

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = new URL(context.request.url);

  if (pathname.startsWith("/api/")) {
    return next();
  }

  if (publicRoutes.includes(pathname)) {
    return next();
  }

  const route = protectedRoutes.find((r) => r.pattern.test(pathname));
  if (!route) {
    return next();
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

  return next();
});
