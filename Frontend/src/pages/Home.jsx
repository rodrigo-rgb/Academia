import { useState, useEffect } from 'react'
import { Row, Col, Card, CardBody } from 'reactstrap'
import { escuelasService, alumnosService, mentoresService, cursosService } from '../services/api'

const Home = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [stats, setStats] = useState({
    escuelas: 0,
    alumnos: 0,
    mentores: 0,
    cursos: 0
  })

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const [escuelas, alumnos, mentores, cursos] = await Promise.all([
        escuelasService.getAll(),
        alumnosService.getAll(),
        mentoresService.getAll(),
        cursosService.getAll()
      ])
      
      setStats({
        escuelas: escuelas.data?.length || 0,
        alumnos: alumnos.data?.length || 0,
        mentores: mentores.data?.length || 0,
        cursos: cursos.data?.length || 0
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  const statsCards = [
    { title: 'Escuelas', value: stats.escuelas, color: 'primary', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg> },
    { title: 'Alumnos', value: stats.alumnos, color: 'success', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
    { title: 'Mentores', value: stats.mentores, color: 'warning', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
    { title: 'Cursos', value: stats.cursos, color: 'info', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg> },
  ]

  return (
    <div>
      <div className="mb-4">
        <h2 className="page-title mb-1">Dashboard</h2>
        <p className="page-subtitle">Bienvenido de nuevo, {user.email?.split('@')[0] || 'Usuario'}</p>
      </div>
      
      <Row className="g-4 mb-4">
        {statsCards.map((stat, index) => (
          <Col lg={3} md={6} key={index}>
            <Card className={`stats-card ${stat.color}`}>
              <CardBody>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h6>{stat.title}</h6>
                    <h2>{stat.value}</h2>
                  </div>
                  <div className="stats-icon">
                    {stat.icon}
                  </div>
                </div>
              </CardBody>
            </Card>
          </Col>
        ))}
      </Row>

      <Row className="g-4">
        <Col lg={8}>
          <Card className="welcome-card h-100">
            <CardBody>
              <h5 className="mb-3" style={{ fontWeight: 600 }}>Bienvenido a Academia Punto Singular</h5>
              <p className="text-muted mb-4">
                Sistema de gestion de cursos de capacitacion. Utiliza el menu lateral para navegar
                entre los diferentes modulos del sistema.
              </p>
              <div className="d-flex gap-2 flex-wrap">
                <div className="feature-item">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  <span>Gestion de alumnos</span>
                </div>
                <div className="feature-item">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  <span>Control de asistencias</span>
                </div>
                <div className="feature-item">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  <span>Seguimiento de entregas</span>
                </div>
              </div>
            </CardBody>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="profile-card h-100">
            <CardBody>
              <h6 className="mb-3" style={{ fontWeight: 600, opacity: 0.9 }}>Tu perfil</h6>
              <div className="d-flex align-items-center gap-3">
                <div className="profile-avatar">
                  {user.email?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{user.email || 'Usuario'}</div>
                  <div style={{ opacity: 0.7, fontSize: '0.875rem' }}>{user.role || 'Sin rol'}</div>
                </div>
              </div>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Home
