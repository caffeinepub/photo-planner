import { RouterProvider, createRouter, createRoute, createRootRoute } from '@tanstack/react-router';
import { Layout } from './components/Layout';
import { EntryList } from './components/EntryList';
import { EntryEditor } from './components/EntryEditor';

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: EntryList,
});

const newEntryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/new',
  component: () => <EntryEditor />,
});

const editEntryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/edit/$entryId',
  component: () => <EntryEditor />,
});

const routeTree = rootRoute.addChildren([indexRoute, newEntryRoute, editEntryRoute]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

function App() {
  return <RouterProvider router={router} />;
}

export default App;
