import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Sidebar from '../components/Sidebar.jsx'
import '../styles/layout.css'

function MainLayout() {
  const { pathname } = useLocation()
  const [openForPathname, setOpenForPathname] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  const isSidebarOpen = openForPathname === pathname
  const closeSidebar = () => setOpenForPathname(null)
  const toggleSidebar = () =>
    setOpenForPathname((prev) => (prev === pathname ? null : pathname))

  useEffect(() => {
    if (!isSidebarOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenForPathname(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSidebarOpen])

  return (
    <div className="app-shell">
      <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      <div
        className={`sidebar-backdrop${isSidebarOpen ? ' open' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <div className="app-content-wrapper">
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={toggleSidebar}
        />
        <main className="app-main">
          <Outlet context={{ searchQuery }} />
        </main>
      </div>
    </div>
  )
}

export default MainLayout
