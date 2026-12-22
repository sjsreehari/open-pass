import "server-only";

export class Busy extends Error {}

/**
 * Lets at most `slots` jobs run at once and up to `line` more wait their turn.
 * Past that, new work is turned away at once instead of piling up until the
 * server runs out of memory. A job must never wait on another job of its own gate.
 */
export function gate(slots: number, line: number) {
  let running = 0;
  const waiting: (() => void)[] = [];
  return async function run<T>(job: () => Promise<T>): Promise<T> {
    if (running < slots) running++;
    else {
      if (waiting.length >= line) throw new Busy();
      // whoever finishes hands its slot straight over, so `running` stays put
      await new Promise<void>((go) => waiting.push(go));
    }
    try {
      return await job();
    } finally {
      const next = waiting.shift();
      if (next) next();
      else running--;
    }
  };
}
