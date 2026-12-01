import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import WhatsAppFAB from '../components/WhatsAppFAB'
import BlobBackground from '../components/BlobBackground'

export default function MainLayout({ darkMode, toggleDarkMode, openAdmin, contact }) {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <BlobBackground />
      <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} onAdminClick={openAdmin} contact={contact} isHome={isHome} />
      <main style={{ paddingTop: isHome ? 0 : 'var(--navbar-height)' }}>
        <Outlet />
      </main>
      <Footer contact={contact} onAdminClick={openAdmin} />
      <WhatsAppFAB contact={contact} />
    </div>
  )
}
