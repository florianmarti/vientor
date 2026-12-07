import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import BlogPreview from './components/BlogPreview'
import Contact from './components/Contact'
import Events from './components/Events'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import Services from './components/Services'
import SocialMedia from './components/SocialMedia'
import { AuthProvider } from './context/AuthContext'
import Churches from './pages/Churches'
import Feed from './pages/Feed'
import Invite from './pages/Invite'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/AdminDashboard'
import PastorDashboard from './pages/PastorDashboard'
import AdminLeads from './pages/AdminLeads'
import RolesManagement from './pages/RolesManagement'
import AcceptInvite from './pages/AcceptInvite'
import Community from './pages/Community'
import UserProfile from './pages/UserProfile'
import Search from './pages/Search'
import MyProfile from './pages/MyProfile'

/** Home actual: Header + Feed + sitio de la iglesia, tal cual. */
// Phase 6D: Roles Management Added
function Home() {
  return (
    <div className="App">
      <Header />
      {/* Red de testimonios (MVP): va primero, antes del sitio de la iglesia. */}
      <Feed />
      <Hero />
      <main>
        <Services />
        <Events />
        <BlogPreview />
        <SocialMedia />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

/** Desplaza a la sección del hash (/#feed, /#contacto) tras cambiar de ruta. */
function ScrollToHash() {
  const { hash, pathname } = useLocation()
  useEffect(() => {
    if (hash) {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.scrollTo(0, 0)
    }
  }, [hash, pathname])
  return null
}

/** Página de iglesias: Header global + directorio + Footer. */
function ChurchesPage() {
  return (
    <div className="App">
      <Header />
      <Churches />
      <Footer />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToHash />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/iglesias" element={<ChurchesPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/invitar/:code" element={<Invite />} />
          <Route path="/dashboard/admin" element={<AdminDashboard />} />
          <Route path="/dashboard/pastor" element={<PastorDashboard />} />
          <Route path="/dashboard/leads" element={<AdminLeads />} />
          <Route path="/dashboard/roles" element={<RolesManagement />} />
          <Route path="/accept-invite" element={<AcceptInvite />} />
          <Route path="/community" element={<Community />} />
          <Route path="/profile/:userId" element={<UserProfile />} />
          <Route path="/profile" element={<MyProfile />} />
          <Route path="/search" element={<Search />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
