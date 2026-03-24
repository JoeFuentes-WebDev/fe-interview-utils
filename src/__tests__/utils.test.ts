import {
  debounce,
  throttle,
  flatten,
  deepClone,
  promiseAll,
  promiseAny,
  promiseAllSettled,
} from '../index';

// ── debounce ───────────────────────────────────────────────────
describe('debounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('does not call fn before delay elapses', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 300);
    debounced();
    expect(fn).not.toHaveBeenCalled();
  });

  it('calls fn once after delay', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 300);
    debounced();
    jest.advanceTimersByTime(300);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('resets timer on rapid calls', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 300);
    debounced();
    jest.advanceTimersByTime(200);
    debounced();
    jest.advanceTimersByTime(200);
    expect(fn).not.toHaveBeenCalled();
    jest.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

// ── throttle ───────────────────────────────────────────────────
describe('throttle', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('calls fn on first invocation', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 300);
    throttled();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('ignores calls within the interval', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 300);
    throttled();
    jest.advanceTimersByTime(100);
    throttled();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('allows a call after the interval', () => {
    const fn = jest.fn();
    const throttled = throttle(fn, 300);
    throttled();
    jest.advanceTimersByTime(300);
    throttled();
    expect(fn).toHaveBeenCalledTimes(2);
  });
});

// ── flatten ────────────────────────────────────────────────────
describe('flatten', () => {
  it('flattens a deeply nested array', () => {
    expect(flatten([1, [2, [3, [4]]]])).toEqual([1, 2, 3, 4]);
  });

  it('handles an already-flat array', () => {
    expect(flatten([1, 2, 3])).toEqual([1, 2, 3]);
  });

  it('handles mixed types', () => {
    expect(flatten([1, ['a', [true, null]]])).toEqual([1, 'a', true, null]);
  });

  it('returns empty array for empty input', () => {
    expect(flatten([])).toEqual([]);
  });
});

// ── deepClone ──────────────────────────────────────────────────
describe('deepClone', () => {
  it('clones a nested object without shared references', () => {
    const original = { a: { b: { c: 42 } } };
    const clone = deepClone(original);
    clone.a.b.c = 99;
    expect(original.a.b.c).toBe(42);
  });

  it('clones arrays', () => {
    const original = [1, [2, 3]];
    const clone = deepClone(original);
    (clone[1] as number[])[0] = 99;
    expect((original[1] as number[])[0]).toBe(2);
  });

  it('handles primitives', () => {
    expect(deepClone(42)).toBe(42);
    expect(deepClone('hello')).toBe('hello');
    expect(deepClone(null)).toBeNull();
  });
});

// ── promiseAll ─────────────────────────────────────────────────
describe('promiseAll', () => {
  it('resolves all values in order', async () => {
    const result = await promiseAll([
      Promise.resolve(1),
      Promise.resolve(2),
      Promise.resolve(3),
    ]);
    expect(result).toEqual([1, 2, 3]);
  });

  it('rejects fast on first failure', async () => {
    await expect(
      promiseAll([Promise.resolve(1), Promise.reject(new Error('fail')), Promise.resolve(3)])
    ).rejects.toThrow('fail');
  });

  it('resolves with empty array for empty input', async () => {
    expect(await promiseAll([])).toEqual([]);
  });
});

// ── promiseAny ─────────────────────────────────────────────────
describe('promiseAny', () => {
  it('resolves with the first fulfilled value', async () => {
    const result = await promiseAny([
      Promise.reject(new Error('x')),
      Promise.resolve('winner'),
      Promise.resolve('second'),
    ]);
    expect(result).toBe('winner');
  });

  it('rejects with AggregateError when all fail', async () => {
    await expect(
      promiseAny([Promise.reject('a'), Promise.reject('b')])
    ).rejects.toBeInstanceOf(AggregateError);
  });
});

// ── promiseAllSettled ──────────────────────────────────────────
describe('promiseAllSettled', () => {
  it('never rejects and captures all outcomes', async () => {
    const results = await promiseAllSettled([
      Promise.resolve(1),
      Promise.reject(new Error('oops')),
      Promise.resolve(3),
    ]);
    expect(results[0]).toEqual({ status: 'fulfilled', value: 1 });
    expect(results[1]).toMatchObject({ status: 'rejected' });
    expect(results[2]).toEqual({ status: 'fulfilled', value: 3 });
  });
});
