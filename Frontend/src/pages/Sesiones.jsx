import { useState, useEffect } from 'react'
import { Card, CardBody, CardHeader, Table, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Spinner } from 'reactstrap'
import { sesionesService, cursosService } from '../services/api'
import Swal from 'sweetalert2'

const Sesiones = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const userRole = user.role || ''
  const canEdit = userRole === 'Admin' || userRole === 'Mentor'
  
  const [sesiones, setSesiones] = useState([])
  const [cursos, setCursos] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [currentSesion, setCurrentSesion] = useState(null)
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    fecha: '',
    horaInicio: '',
    horaFin: '',
    cursoId: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [sesionesRes, cursosRes] = await Promise.all([
        sesionesService.getAll(),
        cursosService.getAll()
      ])
      setSesiones(sesionesRes.data || [])
      setCursos(cursosRes.data || [])
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar los datos', 'error')
    } finally {
      setLoading(false)
    }
  }

  const toggle = () => {
    setModal(!modal)
    if (modal) resetForm()
  }

  const resetForm = () => {
    setFormData({ titulo: '', descripcion: '', fecha: '', horaInicio: '', horaFin: '', cursoId: '' })
    setEditMode(false)
    setCurrentSesion(null)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleCreate = () => {
    resetForm()
    setModal(true)
  }

  const handleEdit = (sesion) => {
    setCurrentSesion(sesion)
    setFormData({
      titulo: sesion.titulo,
      descripcion: sesion.descripcion || '',
      fecha: sesion.fecha?.split('T')[0] || '',
      horaInicio: sesion.horaInicio || '',
      horaFin: sesion.horaFin || '',
      cursoId: sesion.cursoId || ''
    })
    setEditMode(true)
    setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = { ...formData, cursoId: formData.cursoId ? parseInt(formData.cursoId) : null }
      if (editMode) {
        await sesionesService.update(currentSesion.id, data)
        Swal.fire('Éxito', 'Sesión actualizada correctamente', 'success')
      } else {
        await sesionesService.create(data)
        Swal.fire('Éxito', 'Sesión creada correctamente', 'success')
      }
      toggle()
      loadData()
    } catch (error) {
      Swal.fire('Error', error.response?.data?.message || 'Error al guardar', 'error')
    }
  }

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    })

    if (result.isConfirmed) {
      try {
        await sesionesService.delete(id)
        Swal.fire('Eliminado', 'La sesión ha sido eliminada', 'success')
        loadData()
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar la sesión', 'error')
      }
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('es-ES')
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="page-title mb-1">Sesiones</h2>
          <p className="page-subtitle mb-0">Administra las clases programadas</p>
        </div>
        {canEdit && <Button color="primary" onClick={handleCreate}>+ Nueva Sesion</Button>}
      </div>

      <Card>
        <CardHeader><strong>Lista de Sesiones</strong></CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-center py-5"><Spinner color="primary" /></div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Título</th>
                  <th>Curso</th>
                  <th>Fecha</th>
                  <th>Hora Inicio</th>
                  <th>Hora Fin</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sesiones.length === 0 ? (
                  <tr><td colSpan="7" className="text-center text-muted">No hay sesiones registradas</td></tr>
                ) : (
                  sesiones.map((sesion) => (
                    <tr key={sesion.id}>
                      <td>{sesion.id}</td>
                      <td>{sesion.titulo}</td>
                      <td>{sesion.cursoNombre || '-'}</td>
                      <td>{formatDate(sesion.fecha)}</td>
                      <td>{sesion.horaInicio || '-'}</td>
                      <td>{sesion.horaFin || '-'}</td>
                      <td>
                        {canEdit && (
                          <>
                            <Button color="warning" size="sm" className="me-2" onClick={() => handleEdit(sesion)}>Editar</Button>
                            <Button color="danger" size="sm" onClick={() => handleDelete(sesion.id)}>Eliminar</Button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          )}
        </CardBody>
      </Card>

      <Modal isOpen={modal} toggle={toggle}>
        <ModalHeader toggle={toggle}>{editMode ? 'Editar Sesión' : 'Nueva Sesión'}</ModalHeader>
        <Form onSubmit={handleSubmit}>
          <ModalBody>
            <FormGroup>
              <Label for="titulo">Título *</Label>
              <Input type="text" name="titulo" id="titulo" value={formData.titulo} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="descripcion">Descripción</Label>
              <Input type="textarea" name="descripcion" id="descripcion" value={formData.descripcion} onChange={handleChange} rows={2} />
            </FormGroup>
            <FormGroup>
              <Label for="cursoId">Curso *</Label>
              <Input type="select" name="cursoId" id="cursoId" value={formData.cursoId} onChange={handleChange} required>
                <option value="">Seleccionar curso...</option>
                {cursos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </Input>
            </FormGroup>
            <FormGroup>
              <Label for="fecha">Fecha</Label>
              <Input type="date" name="fecha" id="fecha" value={formData.fecha} onChange={handleChange} />
            </FormGroup>
            <div className="row">
              <div className="col-md-6">
                <FormGroup>
                  <Label for="horaInicio">Hora Inicio</Label>
                  <Input type="time" name="horaInicio" id="horaInicio" value={formData.horaInicio} onChange={handleChange} />
                </FormGroup>
              </div>
              <div className="col-md-6">
                <FormGroup>
                  <Label for="horaFin">Hora Fin</Label>
                  <Input type="time" name="horaFin" id="horaFin" value={formData.horaFin} onChange={handleChange} />
                </FormGroup>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={toggle}>Cancelar</Button>
            <Button color="primary" type="submit">{editMode ? 'Actualizar' : 'Crear'}</Button>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  )
}

export default Sesiones
