// Feather — store.js
// A tiny external store: the single source of truth for app state.

export function createStore(initialState = {}) {
  let state = { ...initialState };
  const subscribers = new Set();

  function setState(patch) {
    const next = typeof patch === 'function' ? patch(state) : patch;
    state = { ...state, ...next };
    subscribers.forEach((fn) => fn(state));
  }

  function subscribe(fn) {
    subscribers.add(fn);
    return () => subscribers.delete(fn);
  }

  return { getState: () => state, setState, subscribe };
}

// Shallow compare: primitives by ===, objects key-by-key.
// Components use this to skip re-renders when their slice did not change.
export function shallowEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.is(a[k], b[k]));
}