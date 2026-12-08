// Feather — router.js
// Hash-based router with :param support. Hash mode needs no server config.

export function matchPath(pattern, path) {
  const p = pattern.split('/').filter(Boolean);
  const a = path.split('/').filter(Boolean);
  if (p.length !== a.length) return null;
  const params = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(a[i]);
    else if (p[i] !== a[i]) return null;
  }
  return params;
}

export function createRouter({ routes, outlet, notFound }) {
  let current = null;

  const currentPath = () => (location.hash.replace(/^#/, '') || '/').split('?')[0];

  function resolve() {
    if (current) current.unmount();
    outlet.innerHTML = '';
    const path = currentPath();
    for (const route of routes) {
      const params = matchPath(route.path, path);
      if (params) {
        current = route.component.mount(outlet, { params });
        return;
      }
    }
    if (notFound) current = notFound.mount(outlet, { path });
  }

  function navigate(to) { location.hash = to; }

  window.addEventListener('hashchange', resolve);
  resolve();

  return { navigate, path: currentPath };
}

// Link helper: Link({ to: '/notes', class: 'nav-link' }, 'Notes')
export function Link({ to, class: className, ...rest }, ...children) {
  return {
    tag: 'a',
    props: {
      href: `#${to}`,
      class: className,
      onClick: (e) => { e.preventDefault(); location.hash = to; },
      ...rest,
    },
    children: children.map((c) => (typeof c === 'object' ? c : { text: String(c) })),
  };
}