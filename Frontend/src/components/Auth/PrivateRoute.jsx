import { Navigate, useLocation } from 'react-router-dom'

const PrivateRoute = ({ children, allowChangePassword = false }) => {
  const token = localStorage.getItem('token')
  const location = useLocation()
  
  if (!token) {
    return <Navigate to="/login" replace />
  }
  
  // Verificar si debe cambiar contraseña
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const mustChangePassword = user.mustChangePassword
  
  // Si debe cambiar contraseña y no está en la página de cambio de contraseña, redirigir
  if (mustChangePassword && location.pathname !== '/cambiar-password') {
    return <Navigate to="/cambiar-password" replace />
  }
  
  return children
}

export default PrivateRoute
