import { BrowserRouter, Route, Routes } from 'react-router-dom'
import BlogPreview from './components/BlogPreview'
import Contact from './components/Contact'
import Events from './components/Events'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import Services from './components/Services'
import SocialMedia from './components/SocialMedia'
import { AuthProvider } from './context/AuthContext'
import Feed from './pages/Feed'
import Invite from './pages/Invite'
import Login from './pages/Login'
import Register from './pages/Register'

/** Home actual: Header + Feed + sitio de la iglesia, tal cual. */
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

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/invitar/:code" element={<Invite />} />
          {/* Pendiente: /dashboard no existe todavía (Fase 3). */}
          <Route path="*" element={<Home />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
