// Feather — component.js
// Component model: subscribe to the store through a selector and patch the
// DOM only when the selected slice actually changed.

import { createElement, patchChildren } from './vdom.js';
import { shallowEqual } from './store.js';

export function defineComponent({ name, store, select, render }) {
  return {
    name,
    mount(container, props = {}) {
      let prevSlice = select ? select(store.getState()) : store.getState();
      let prevTree = render(props, store.getState());

      const host = document.createElement('div');
      host.className = 'feather-component';
      host.dataset.component = name;
      host.dataset.renders = '1';
      host.appendChild(createElement(prevTree));
      container.appendChild(host);

      const unsubscribe = store.subscribe(() => {
        const state = store.getState();
        const nextSlice = select ? select(state) : state;
        // Only re-render when this component's slice changed.
        if (shallowEqual(nextSlice, prevSlice)) return;
        prevSlice = nextSlice;
        const newTree = render(props, state);
        patchChildren(host, [prevTree], [newTree]);
        prevTree = newTree;
        host.dataset.renders = String(Number(host.dataset.renders) + 1);
      });

      return {
        host,
        unmount() { unsubscribe(); host.remove(); },
      };
    },
  };
}