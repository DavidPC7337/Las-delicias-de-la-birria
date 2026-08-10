const flagKey = "__lasDeliciasProcessGuard";
const g = globalThis as unknown as Record<string, unknown>;

if (!g[flagKey]) {
  g[flagKey] = true;

  process.on("uncaughtException", (err) => {
    console.error("[fatal] uncaughtException:", err instanceof Error ? err.stack : err);
  });

  process.on("unhandledRejection", (reason) => {
    console.error("[fatal] unhandledRejection:", reason instanceof Error ? reason.stack : reason);
  });
}
