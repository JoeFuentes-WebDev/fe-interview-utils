# fe-interview-utils

Hand-rolled JavaScript/TypeScript utilities that come up constantly in frontend interviews. Each implementation is intentionally minimal — written to understand, not just pass tests.

## Utilities

### `debounce(fn, delay)`
Delays invoking `fn` until after `delay` ms of silence. Timer resets on every call.

```ts
const search = debounce((query: string) => fetchResults(query), 300);
input.addEventListener('input', (e) => search(e.target.value));
```

**Key mechanics:** `timer` lives in closure. `clearTimeout` before every new `setTimeout`. Inner function spreads `...args`.

### `throttle(fn, interval)`
Invokes `fn` at most once per `interval` ms. Timestamp gate — no `setTimeout` needed.

```ts
const onScroll = throttle(() => updateNav(), 100);
window.addEventListener('scroll', onScroll);
```

**Key mechanics:** `lastCalled = 0` in closure. `if (Date.now() - lastCalled >= interval)` gate. Simple, no queued trailing call.

### `flatten(arr)`
Recursively flattens a nested array to a single level.

```ts
flatten([1, [2, [3, [4]]]]); // [1, 2, 3, 4]
```

**Key mechanics:** `Array.isArray` check. Shared `result = []` accumulator via default param. `forEach` + recurse.

### `deepClone(value)`
Deep-copies any JSON-serialisable value. Array check before object check (arrays are objects).

```ts
const copy = deepClone({ a: { b: [1, 2, 3] } });
```

**Key mechanics:** `Array.isArray` first. `Object.fromEntries(Object.entries(...))` for objects. Primitives fall through unchanged.

### `promiseAll(promises)`
Resolves when all promises resolve; rejects immediately on first failure.

```ts
const [users, posts] = await promiseAll([fetchUsers(), fetchPosts()]);
```

**Key mechanics:** Counter + index assignment (not `.push`) to preserve order. `.catch(reject)` for fail-fast.

### `promiseAny(promises)`
Resolves with the first fulfilled value. Rejects only if all fail (`AggregateError`).

```ts
const fastest = await promiseAny([mirror1.fetch(), mirror2.fetch()]);
```

**Key mechanics:** Inverted logic from `promiseAll`. Tracks rejections. `.then(resolve)` on first win.

### `promiseAllSettled(promises)`
Never rejects. Returns all outcomes as `{ status, value | reason }`.

```ts
const results = await promiseAllSettled([p1, p2, p3]);
results.forEach(r => r.status === 'fulfilled' ? use(r.value) : log(r.reason));
```

**Key mechanics:** Tracks `processed` count. `.finally()` to increment. Result shape: `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`.

## Running tests

```bash
npm install
npm test
```

## Notes

These are the ~7 JS utility problems that show up most often in frontend interviews at Staff/Senior level. Implementations prioritise clarity and correctness over cleverness. Every function has full test coverage.
