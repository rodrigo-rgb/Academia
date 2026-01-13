import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardBody, Form, FormGroup, Label, Input, Button, Alert } from 'reactstrap'
import { authService } from '../../services/api'
import Swal from 'sweetalert2'
import './Auth.css'

const CambiarPassword = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const validatePassword = () => {
    if (formData.newPassword.length < 6) {
      setError('La nueva contraseña debe tener al menos 6 caracteres')
      return false
    }
    if (formData.newPassword !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden')
      return false
    }
    if (formData.currentPassword === formData.newPassword) {
      setError('La nueva contraseña debe ser diferente a la actual')
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!validatePassword()) return

    setLoading(true)

    try {
      await authService.changePassword(formData)
      
      // Actualizar el flag en localStorage
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      user.mustChangePassword = false
      localStorage.setItem('user', JSON.stringify(user))
      
      Swal.fire({
        icon: 'success',
        title: '¡Contraseña actualizada!',
        text: 'Tu contraseña ha sido actualizada exitosamente.',
        confirmButtonText: 'Continuar'
      }).then(() => {
        navigate('/')
      })
    } catch (err) {
      const errorData = err.response?.data
      let errorMessage = 'Error al cambiar la contraseña'
      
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
            <h2>Cambiar Contrasena</h2>
            <p className="text-muted">Por seguridad, debes actualizar tu contrasena</p>
          </div>

          {error && <Alert color="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label for="currentPassword">Contraseña Actual</Label>
              <Input
                type="password"
                name="currentPassword"
                id="currentPassword"
                placeholder="Contraseña actual"
                value={formData.currentPassword}
                onChange={handleChange}
                required
              />
              <small className="text-muted">
                Si es tu primera vez, usa: <code>Temporal123!</code>
              </small>
            </FormGroup>

            <FormGroup>
              <Label for="newPassword">Nueva Contraseña</Label>
              <Input
                type="password"
                name="newPassword"
                id="newPassword"
                placeholder="Nueva contraseña"
                value={formData.newPassword}
                onChange={handleChange}
                required
                minLength={6}
              />
            </FormGroup>

            <FormGroup>
              <Label for="confirmPassword">Confirmar Nueva Contraseña</Label>
              <Input
                type="password"
                name="confirmPassword"
                id="confirmPassword"
                placeholder="Confirmar nueva contraseña"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </FormGroup>

            <Button color="primary" block disabled={loading} className="mt-4">
              {loading ? 'Actualizando...' : 'Cambiar Contraseña'}
            </Button>
          </Form>
        </CardBody>
      </Card>
    </div>
  )
}

export default CambiarPassword
