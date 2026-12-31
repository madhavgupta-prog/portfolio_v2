/**
 * DEV-only diagnostics logger. Every call compiles out of production builds
 * (guarded twice: the import site checks import.meta.env.DEV, and this module
 * body is replaced by empty branches after dead-code elimination).
 */
export function introDebug(...args: unknown[]): void {
  if (import.meta.env.DEV) {
    console.log('[intro]', ...args)
  }
}
