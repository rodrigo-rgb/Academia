import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Card, CardBody, Form, FormGroup, Label, Input, Button, Alert } from 'reactstrap'
import { authService } from '../../services/api'
import Swal from 'sweetalert2'
import './Auth.css'

// Función para decodificar el token JWT
const decodeToken = (token) => {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch (error) {
    return null
  }
}

const Login = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await authService.login(formData)
      const { token, mustChangePassword, email, roles } = response.data
      localStorage.setItem('token', token)
      
      // Decodificar el token para obtener el rol
      const decoded = decodeToken(token)
      const role = decoded?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || roles?.[0] || 'User'
      
      localStorage.setItem('user', JSON.stringify({ 
        email: email || formData.email,
        role: role,
        mustChangePassword: mustChangePassword
      }))
      
      // Si debe cambiar la contraseña, redirigir a la página de cambio
      if (mustChangePassword) {
        Swal.fire({
          icon: 'info',
          title: 'Cambio de contraseña requerido',
          text: 'Por seguridad, debes cambiar tu contraseña temporal.',
          confirmButtonText: 'Entendido'
        }).then(() => {
          navigate('/cambiar-password')
        })
      } else {
        Swal.fire({
          icon: 'success',
          title: '¡Bienvenido!',
          text: `Has iniciado sesión como ${role}`,
          timer: 1500,
          showConfirmButton: false
        })
        
        navigate('/')
      }
    } catch (err) {
      const errorData = err.response?.data
      let errorMessage = 'Error al iniciar sesión'
      
      if (typeof errorData === 'string') {
        errorMessage = errorData
      } else if (errorData?.message) {
        errorMessage = errorData.message
      } else if (errorData?.error) {
        errorMessage = errorData.error
      }
      
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <Card className="login-card">
        <CardBody>
          <div className="text-center mb-4">
            <div className="login-logo">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
            </div>
            <h2>Academia Punto Singular</h2>
            <p className="text-muted">Inicia sesion para continuar</p>
          </div>

          {error && <Alert color="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label for="email">Correo Electronico</Label>
              <Input
                type="email"
                name="email"
                id="email"
                placeholder="correo@ejemplo.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </FormGroup>

            <FormGroup>
              <Label for="password">Contrasena</Label>
              <div className="password-input-wrapper">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  id="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button 
                  type="button" 
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </FormGroup>

            <Button color="primary" block disabled={loading} className="mt-4">
              {loading ? 'Ingresando...' : 'Iniciar Sesion'}
            </Button>
          </Form>

          <div className="text-center mt-4">
            <small className="text-muted">
              ¿No tienes cuenta? <Link to="/register">Registrate</Link>
            </small>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

export default Login
