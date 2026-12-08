// Feather — vdom.js
// Minimal virtual DOM: h(), createElement(), and a diff/patch that reuses
// existing DOM nodes so only what actually changed touches the DOM.

export function h(tag, props = {}, ...children) {
  return { tag, props: props || {}, children: normalize(children) };
}

function normalize(children) {
  return children
    .flat(Infinity)
    .filter((c) => c !== null && c !== undefined && c !== false && c !== true)
    .map((c) => (typeof c === 'object' ? c : { text: String(c) }));
}

// Build a real DOM node from a vnode (recursively) and remember the node
// on the vnode so later patches can find and reuse it.
export function createElement(vnode) {
  if (vnode.text !== undefined) {
    const node = document.createTextNode(vnode.text);
    vnode.el = node;
    return node;
  }
  const el = document.createElement(vnode.tag);
  setProps(el, {}, vnode.props);
  vnode.children.forEach((child) => el.appendChild(createElement(child)));
  vnode.el = el;
  return el;
}

function setProps(el, oldProps, newProps) {
  // Remove props that disappeared (including old event listeners).
  for (const k in oldProps) {
    if (k in newProps) continue;
    if (k.startsWith('on')) el.removeEventListener(k.slice(2).toLowerCase(), oldProps[k]);
    else el.removeAttribute(k);
  }
  // Add or update props.
  for (const k in newProps) {
    const v = newProps[k];
    if (oldProps[k] === v) continue;
    if (k.startsWith('on')) {
      if (oldProps[k]) el.removeEventListener(k.slice(2).toLowerCase(), oldProps[k]);
      el.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (k === 'class') {
      el.setAttribute('class', v);
    } else if (k === 'style' && typeof v === 'object') {
      el.setAttribute('style', Object.entries(v).map(([p, x]) => `${p}:${x}`).join(';'));
    } else if (k === 'value' || k === 'checked') {
      el[k] = v;
    } else {
      el.setAttribute(k, v);
    }
  }
}

// Patch one node in place. Assumes oldV.el exists inside parentEl.
export function patchNode(parentEl, oldV, newV) {
  // Text nodes: update in place if the text changed.
  if (oldV.text !== undefined || newV.text !== undefined) {
    if (oldV.text === newV.text) { newV.el = oldV.el; return; }
    const node = document.createTextNode(newV.text ?? '');
    parentEl.replaceChild(node, oldV.el);
    newV.el = node;
    return;
  }
  // Different tag: replace wholesale.
  if (oldV.tag !== newV.tag) {
    const el = createElement(newV);
    parentEl.replaceChild(el, oldV.el);
    return;
  }
  // Same tag: patch props and children in place. Untouched children keep
  // their exact DOM element — this is what makes "only what changed" true.
  newV.el = oldV.el;
  setProps(newV.el, oldV.props, newV.props);
  patchChildren(newV.el, oldV.children, newV.children);
}

// Reconcile children. Matched by key first (stable identity for lists),
// then by position. Removed children are detached.
export function patchChildren(parentEl, oldC = [], newC = []) {
  const oldKeyed = new Map();
  for (const child of oldC) {
    if (child?.props?.key !== undefined && child?.props?.key !== null) {
      oldKeyed.set(child.props.key, child);
    }
  }

  const usedOld = new Set();
  const maxLen = Math.max(oldC.length, newC.length);

  for (let i = 0; i < newC.length; i++) {
    const newChild = newC[i];
    const key = newChild?.props?.key;
    let matchedOld = null;

    if (key !== undefined && key !== null && oldKeyed.has(key)) {
      matchedOld = oldKeyed.get(key);
      usedOld.add(matchedOld);
    } else if (i < oldC.length && !usedOld.has(oldC[i])) {
      const candidate = oldC[i];
      const candidateKey = candidate?.props?.key;
      if (candidateKey === undefined || candidateKey === null) {
        matchedOld = candidate;
        usedOld.add(candidate);
      }
    }

    const anchor = parentEl.childNodes[i] || null;

    if (!matchedOld) {
      parentEl.insertBefore(createElement(newChild), anchor);
    } else {
      patchNode(parentEl, matchedOld, newChild);
      if (matchedOld.el && matchedOld.el !== anchor) {
        parentEl.insertBefore(matchedOld.el, anchor);
      }
    }
  }

  for (const oldChild of oldC) {
    if (!usedOld.has(oldChild) && oldChild?.el && oldChild.el.parentNode === parentEl) {
      parentEl.removeChild(oldChild.el);
    }
  }
}