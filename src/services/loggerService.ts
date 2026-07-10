type LogLevel = "debug" | "info" | "warn" | "error";

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const currentLevel: LogLevel = (process.env.LOG_LEVEL as LogLevel) || "info";

const formatTimestamp = (): string => {
  const d = new Date();
  return `${d.toISOString().split("T")[0]} ${d.toLocaleTimeString("es-MX", { hour12: false })}`;
};

const shouldLog = (level: LogLevel): boolean => {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel];
};

const stringify = (data: unknown): string => {
  if (typeof data === "string") return data;
  if (data instanceof Error) return `${data.name}: ${data.message}`;
  try {
    return JSON.stringify(data, (_key, value) =>
      value instanceof Error ? `${value.name}: ${value.message}` : value,
    );
  } catch {
    return String(data);
  }
};

const log = (level: LogLevel, message: string, data?: unknown) => {
  if (!shouldLog(level)) return;
  const prefix = `[${formatTimestamp()}] [${level.toUpperCase()}]`;
  const line = data ? `${prefix} ${message} ${stringify(data)}` : `${prefix} ${message}`;
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
};

export const logger = {
  debug: (message: string, data?: unknown) => log("debug", message, data),
  info: (message: string, data?: unknown) => log("info", message, data),
  warn: (message: string, data?: unknown) => log("warn", message, data),
  error: (message: string, data?: unknown) => log("error", message, data),
};
