import { createBrowserRouter, RouterProvider } from 'react-router'
import { HomePage } from './pages/HomePage'
import { AncestorTreePage } from './pages/AncestorTreePage'
import { EvolutionPathPage } from './pages/EvolutionPathPage'

const router = createBrowserRouter(
  [
    { path: '/', element: <HomePage /> },
    { path: '/arvore', element: <AncestorTreePage /> },
    { path: '/caminho', element: <EvolutionPathPage /> },
  ],
  { basename: '/digi-time-strange-guide' },
)

function App() {
  return <RouterProvider router={router} />
}

export default App
