import { createBrowserRouter } from 'react-router-dom'
import RootLayout from './components/RootLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import ToolPage from './pages/ToolPage.jsx'

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/tools/:slug', element: <ToolPage /> },
    ],
  },
])

export default router
