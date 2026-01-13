import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardBody, CardHeader, Row, Col, Button } from 'reactstrap'

const Perfil = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState({})

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}')
    setUser(userData)
  }, [])

  const getUserInitials = () => {
    const email = user.email || 'U'
    return email.charAt(0).toUpperCase()
  }

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'Admin': return 'bg-danger'
      case 'Mentor': return 'bg-primary'
      case 'Alumno': return 'bg-success'
      default: return 'bg-secondary'
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title">Mi Perfil</h1>
          <p className="page-subtitle">Informacion de tu cuenta</p>
        </div>
      </div>

      <Row>
        <Col lg={4}>
          <Card className="mb-4">
            <CardBody className="text-center py-5">
              <div 
                className="mx-auto mb-4"
                style={{
                  width: '100px',
                  height: '100px',
                  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  borderRadius: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '2.5rem',
                  fontWeight: '600',
                  boxShadow: '0 10px 30px rgba(99, 102, 241, 0.3)'
                }}
              >
                {getUserInitials()}
              </div>
              <h4 className="mb-1">{user.email}</h4>
              <span className={`badge ${getRoleBadgeColor(user.role)} px-3 py-2`}>
                {user.role || 'Sin rol'}
              </span>
            </CardBody>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="mb-4">
            <CardHeader>
              <h5 className="mb-0">Informacion de la Cuenta</h5>
            </CardHeader>
            <CardBody>
              <Row className="mb-3">
                <Col sm={4}>
                  <strong className="text-muted">Correo Electronico</strong>
                </Col>
                <Col sm={8}>
                  {user.email}
                </Col>
              </Row>
              <Row className="mb-3">
                <Col sm={4}>
                  <strong className="text-muted">Rol</strong>
                </Col>
                <Col sm={8}>
                  <span className={`badge ${getRoleBadgeColor(user.role)}`}>
                    {user.role || 'Sin rol'}
                  </span>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col sm={4}>
                  <strong className="text-muted">Estado de Contraseña</strong>
                </Col>
                <Col sm={8}>
                  {user.mustChangePassword ? (
                    <span className="badge bg-warning text-dark">Debe cambiar contraseña</span>
                  ) : (
                    <span className="badge bg-success">Contraseña segura</span>
                  )}
                </Col>
              </Row>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h5 className="mb-0">Seguridad</h5>
            </CardHeader>
            <CardBody>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h6 className="mb-1">Contraseña</h6>
                  <p className="text-muted mb-0 small">
                    Cambia tu contraseña para mantener tu cuenta segura
                  </p>
                </div>
                <Button 
                  color="primary" 
                  outline
                  onClick={() => navigate('/cambiar-password')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="me-2">
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  Cambiar Contraseña
                </Button>
              </div>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Perfil
