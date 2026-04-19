/* A tiny structured logger. Kept deliberately minimal — production would swap
 * this out for pino/winston without touching call sites. */
export const logger = {
  info: (msg: string, meta?: unknown) =>
    // eslint-disable-next-line no-console
    console.log(`[info] ${msg}`, meta ?? ""),
  warn: (msg: string, meta?: unknown) =>
    // eslint-disable-next-line no-console
    console.warn(`[warn] ${msg}`, meta ?? ""),
  error: (msg: string, meta?: unknown) =>
    // eslint-disable-next-line no-console
    console.error(`[error] ${msg}`, meta ?? ""),
};
