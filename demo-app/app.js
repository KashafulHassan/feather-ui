// Feather demo app — Todos + Notes + About, hash routing.
import { createStore, h, defineComponent, createRouter } from '../src/index.js';

// ---- state + actions ----
const store = createStore({
  todos: [{ id: 't1', text: 'Read the Feather README', done: false }],
  notes: [{ id: 'n1', text: 'Feather patches only the nodes that changed.' }],
});

const actions = {
  addTodo(text) {
    store.setState((s) => ({ todos: [...s.todos, { id: crypto.randomUUID(), text, done: false }] }));
  },
  toggleTodo(id) {
    store.setState((s) => ({ todos: s.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }));
  },
  removeTodo(id) {
    store.setState((s) => ({ todos: s.todos.filter((t) => t.id !== id) }));
  },
  addNote(text) {
    store.setState((s) => ({ notes: [...s.notes, { id: crypto.randomUUID(), text }] }));
  },
  removeNote(id) {
    store.setState((s) => ({ notes: s.notes.filter((n) => n.id !== id) }));
  },
};

// ---- pages (one component each; select gates re-renders) ----
const TodoPage = defineComponent({
  name: 'TodoPage',
  store,
  select: (s) => s.todos,
  render: () =>
    h('section', { class: 'card' },
      h('h1', {}, 'Todos'),
      h('form', {
        class: 'row',
        onSubmit: (e) => {
          e.preventDefault();
          const input = e.target.elements.namedItem('todo');
          if (input.value.trim()) actions.addTodo(input.value.trim());
          input.value = '';
        },
      },
        h('input', { name: 'todo', class: 'input', placeholder: 'What needs doing?', autocomplete: 'off' }),
        h('button', { class: 'btn btn-primary', type: 'submit' }, 'Add'),
      ),
      h('ul', { class: 'list' },
        store.getState().todos.map((t) =>
          h('li', { key: t.id, class: 'item' },
            h('button', { class: 'check', 'aria-label': 'toggle done', onClick: () => actions.toggleTodo(t.id) }, t.done ? '✓' : ''),
            h('span', { class: t.done ? 'text done' : 'text' }, t.text),
            h('button', { class: 'btn btn-danger', onClick: () => actions.removeTodo(t.id) }, 'Delete'),
          ),
        ),
      ),
      h('p', { class: 'hint' }, 'Inspect the page: each todo keeps its DOM node across updates (keyed diffing).'),
    ),
});

const NotesPage = defineComponent({
  name: 'NotesPage',
  store,
  select: (s) => s.notes,
  render: () =>
    h('section', { class: 'card' },
      h('h1', {}, 'Notes'),
      h('form', {
        class: 'row',
        onSubmit: (e) => {
          e.preventDefault();
          const input = e.target.elements.namedItem('note');
          if (input.value.trim()) actions.addNote(input.value.trim());
          input.value = '';
        },
      },
        h('input', { name: 'note', class: 'input', placeholder: 'Write a note…', autocomplete: 'off' }),
        h('button', { class: 'btn btn-primary', type: 'submit' }, 'Add'),
      ),
      h('ul', { class: 'list' },
        store.getState().notes.map((n) =>
          h('li', { key: n.id, class: 'item' },
            h('span', { class: 'text' }, n.text),
            h('button', { class: 'btn btn-danger', onClick: () => actions.removeNote(n.id) }, 'Delete'),
          ),
        ),
      ),
    ),
});

const AboutPage = defineComponent({
  name: 'AboutPage',
  store,
  select: () => null, // never depends on state → never re-renders
  render: () =>
    h('section', { class: 'card' },
      h('h1', {}, 'About Feather'),
      h('p', {}, 'Feather is a ~3 kB reactive UI library in plain JavaScript: a store, a minimal virtual DOM with keyed diffing, a component model with selectors, and a hash router. No build step, no dependencies.'),
      h('p', {}, 'Palette: Sky Blue #1E9BF0, Cream White #FFFEF7, Amber Red #FF4D00.'),
    ),
});

const NotFoundPage = defineComponent({
  name: 'NotFoundPage',
  store,
  select: () => null,
  render: (props) =>
    h('section', { class: 'card' },
      h('h1', { style: { color: 'var(--amber-red)' } }, '404'),
      h('p', {}, `No route matches "${props.path}". Try #/, #/notes or #/about.`),
    ),
});

// ---- router + active nav ----
const outlet = document.getElementById('app');
createRouter({
  outlet,
  routes: [
    { path: '/', component: TodoPage },
    { path: '/notes', component: NotesPage },
    { path: '/about', component: AboutPage },
  ],
  notFound: NotFoundPage,
});

const links = document.querySelectorAll('.nav a');
function markActive() {
  const path = location.hash.replace(/^#/, '') || '/';
  links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${path}`));
}
window.addEventListener('hashchange', markActive);
markActive();