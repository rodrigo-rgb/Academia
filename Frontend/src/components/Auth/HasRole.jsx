import { Navigate } from 'react-router-dom'

const HasRole = ({ children, roles }) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const userRole = user.role || ''
  
  // Si no se especifican roles, permitir acceso
  if (!roles || roles.length === 0) {
    return children
  }
  
  // Verificar si el usuario tiene alguno de los roles permitidos
  if (roles.includes(userRole)) {
    return children
  }
  
  // Si no tiene el rol, redirigir a unauthorized
  return <Navigate to="/unauthorized" replace />
}

export default HasRole
