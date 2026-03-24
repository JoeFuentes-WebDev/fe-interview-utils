// ─────────────────────────────────────────────────────────────────────────────
// debounce
// Returns a function that delays invoking `fn` until after `delay` ms have
// elapsed since the last call. The timer resets on every invocation.
// ─────────────────────────────────────────────────────────────────────────────
export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;

  return function (...args: Parameters<T>) {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// throttle
// Returns a function that invokes `fn` at most once per `interval` ms.
// Uses a timestamp gate — no setTimeout needed, no queued trailing call.
// ─────────────────────────────────────────────────────────────────────────────
export function throttle<T extends (...args: unknown[]) => void>(
  fn: T,
  interval: number
): (...args: Parameters<T>) => void {
  let lastCalled = 0;

  return function (...args: Parameters<T>) {
    const now = Date.now();
    if (now - lastCalled >= interval) {
      lastCalled = now;
      fn(...args);
    }
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// flatten
// Recursively flattens a nested array to a single-level array.
// Collects results into a shared accumulator via default param.
// ─────────────────────────────────────────────────────────────────────────────
export function flatten(arr: unknown[], result: unknown[] = []): unknown[] {
  arr.forEach((item) => {
    if (Array.isArray(item)) {
      flatten(item, result);
    } else {
      result.push(item);
    }
  });
  return result;
}

// ─────────────────────────────────────────────────────────────────────────────
// deepClone
// Returns a deep copy of any JSON-serialisable value.
// Array check comes first because arrays ARE objects in JS.
// Primitives fall through the bottom unchanged.
// ─────────────────────────────────────────────────────────────────────────────
export function deepClone<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(deepClone) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, deepClone(v)])
    ) as T;
  }
  return value; // primitive: number, string, boolean, null, undefined
}

// ─────────────────────────────────────────────────────────────────────────────
// promiseAll
// Resolves when every promise resolves; rejects immediately on first failure.
// Uses a counter + index assignment (not push) to preserve result order.
// ─────────────────────────────────────────────────────────────────────────────
export function promiseAll<T>(promises: Promise<T>[]): Promise<T[]> {
  return new Promise((resolve, reject) => {
    if (promises.length === 0) return resolve([]);

    const results: T[] = new Array(promises.length);
    let resolved = 0;

    promises.forEach((p, i) => {
      Promise.resolve(p)
        .then((value) => {
          results[i] = value;
          if (++resolved === promises.length) resolve(results);
        })
        .catch(reject);
    });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// promiseAny
// Resolves with the first fulfilled value.
// Rejects only if ALL promises reject (AggregateError).
// Inverted logic from promiseAll: tracks rejections, resolves on first win.
// ─────────────────────────────────────────────────────────────────────────────
export function promiseAny<T>(promises: Promise<T>[]): Promise<T> {
  return new Promise((resolve, reject) => {
    if (promises.length === 0)
      return reject(new AggregateError([], 'All promises were rejected'));

    const errors: unknown[] = new Array(promises.length);
    let rejected = 0;

    promises.forEach((p, i) => {
      Promise.resolve(p)
        .then(resolve)
        .catch((err) => {
          errors[i] = err;
          if (++rejected === promises.length)
            reject(new AggregateError(errors, 'All promises were rejected'));
        });
    });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// promiseAllSettled
// Always resolves. Returns an array of result objects — never rejects.
// Shape: { status: 'fulfilled', value } | { status: 'rejected', reason }
// ─────────────────────────────────────────────────────────────────────────────
type SettledResult<T> =
  | { status: 'fulfilled'; value: T }
  | { status: 'rejected'; reason: unknown };

export function promiseAllSettled<T>(
  promises: Promise<T>[]
): Promise<SettledResult<T>[]> {
  return new Promise((resolve) => {
    if (promises.length === 0) return resolve([]);

    const results: SettledResult<T>[] = new Array(promises.length);
    let processed = 0;

    promises.forEach((p, i) => {
      Promise.resolve(p)
        .then((value) => {
          results[i] = { status: 'fulfilled', value };
        })
        .catch((reason) => {
          results[i] = { status: 'rejected', reason };
        })
        .finally(() => {
          if (++processed === promises.length) resolve(results);
        });
    });
  });
}
