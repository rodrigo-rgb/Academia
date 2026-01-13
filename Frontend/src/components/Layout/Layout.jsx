import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { Container, Nav, NavItem, Dropdown, DropdownToggle, DropdownMenu, DropdownItem } from 'reactstrap'
import './Layout.css'

// Iconos SVG modernos
const icons = {
  inicio: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  escuelas: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h6"/><path d="M8 11h8"/></svg>,
  alumnos: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  mentores: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  cursos: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>,
  actividades: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>,
  sesiones: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>,
  inscripciones: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="m9 14 2 2 4-4"/></svg>,
  asistencias: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
  entregas: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>,
  logout: <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>,
  perfil: <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  password: <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
}

const Layout = () => {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const userRole = user.role || ''
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const toggleDropdown = () => setDropdownOpen(!dropdownOpen)

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  // Obtener iniciales del usuario
  const getUserInitials = () => {
    const email = user.email || 'U'
    return email.charAt(0).toUpperCase()
  }

  // Menu base para todos los usuarios
  const menuItems = [
    { path: '/', label: 'Inicio', icon: 'inicio', roles: [] },
    { path: '/escuelas', label: 'Escuelas', icon: 'escuelas', roles: ['Admin'] },
    { path: '/alumnos', label: 'Alumnos', icon: 'alumnos', roles: ['Admin', 'Mentor'] },
    { path: '/mentores', label: 'Mentores', icon: 'mentores', roles: ['Admin'] },
    { path: '/cursos', label: 'Cursos', icon: 'cursos', roles: [] },
    { path: '/sesiones', label: 'Sesiones', icon: 'sesiones', roles: [] },
    { path: '/inscripciones', label: 'Inscripciones', icon: 'inscripciones', roles: ['Admin'] },
    { path: '/asistencias', label: 'Asistencias', icon: 'asistencias', roles: ['Admin', 'Mentor'] },
    { path: '/entregas', label: 'Entregas', icon: 'entregas', roles: [] },
  ]

  // Filtrar menu segun rol del usuario
  const filteredMenu = menuItems.filter(item => {
    if (item.roles.length === 0) return true
    return item.roles.includes(userRole)
  })

  return (
    <div className="app-wrapper">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="brand-logo">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
            <path d="M6 12v5c3 3 9 3 12 0v-5"/>
          </svg>
          <span>Academia Punto Singular</span>
        </div>
        
        <Nav vertical className="flex-grow-1">
          {filteredMenu.map((item) => (
            <NavItem key={item.path}>
              <NavLink 
                to={item.path} 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                end={item.path === '/'}
              >
                {icons[item.icon]}
                <span>{item.label}</span>
              </NavLink>
            </NavItem>
          ))}
        </Nav>

        <div className="user-info">
          <Dropdown isOpen={dropdownOpen} toggle={toggleDropdown} direction="up">
            <DropdownToggle tag="div" className="user-info-content" style={{ cursor: 'pointer' }}>
              <div className="user-avatar">
                {getUserInitials()}
              </div>
              <div className="user-details">
                <div className="user-email">{user.email || 'Usuario'}</div>
                <div className="user-role">{userRole || 'Sin rol'}</div>
              </div>
              <div className="dropdown-arrow">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="18 15 12 9 6 15"/>
                </svg>
              </div>
            </DropdownToggle>
            <DropdownMenu className="user-dropdown-menu">
              <DropdownItem header className="dropdown-header">
                <div className="dropdown-user-info">
                  <div className="dropdown-avatar">{getUserInitials()}</div>
                  <div>
                    <div className="dropdown-email">{user.email}</div>
                    <div className="dropdown-role">{userRole}</div>
                  </div>
                </div>
              </DropdownItem>
              <DropdownItem divider />
              <DropdownItem onClick={() => navigate('/perfil')}>
                {icons.perfil}
                <span>Mi Perfil</span>
              </DropdownItem>
              <DropdownItem onClick={() => navigate('/cambiar-password')}>
                {icons.password}
                <span>Cambiar Contraseña</span>
              </DropdownItem>
              <DropdownItem divider />
              <DropdownItem onClick={handleLogout} className="logout-item">
                {icons.logout}
                <span>Cerrar Sesion</span>
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content flex-grow-1">
        <Container fluid className="p-4">
          <Outlet />
        </Container>
      </div>
    </div>
  )
}

export default Layout
