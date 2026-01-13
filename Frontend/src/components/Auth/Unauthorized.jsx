import { Link } from 'react-router-dom'
import { Container, Card, CardBody, Button } from 'reactstrap'

const Unauthorized = () => {
  return (
    <Container className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <Card className="text-center" style={{ maxWidth: '400px' }}>
        <CardBody>
          <h1 className="text-danger mb-4">403</h1>
          <h4>Acceso No Autorizado</h4>
          <p className="text-muted">No tienes permisos para acceder a esta página.</p>
          <Link to="/">
            <Button color="primary">Volver al Inicio</Button>
          </Link>
        </CardBody>
      </Card>
    </Container>
  )
}

export default Unauthorized
