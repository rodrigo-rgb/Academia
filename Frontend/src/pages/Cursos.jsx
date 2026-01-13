import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardBody, CardHeader, Table, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Spinner } from 'reactstrap'
import { cursosService, mentoresService } from '../services/api'
import Swal from 'sweetalert2'

const Cursos = () => {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const userRole = user.role || ''
  const canEdit = userRole === 'Admin' || userRole === 'Mentor'
  
  const [cursos, setCursos] = useState([])
  const [mentores, setMentores] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [currentCurso, setCurrentCurso] = useState(null)
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    fechaInicio: '',
    fechaFin: '',
    mentorId: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [cursosRes, mentoresRes] = await Promise.all([
        cursosService.getAll(),
        mentoresService.getAll()
      ])
      setCursos(cursosRes.data || [])
      setMentores(mentoresRes.data || [])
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
    setFormData({ nombre: '', descripcion: '', fechaInicio: '', fechaFin: '', mentorId: '' })
    setEditMode(false)
    setCurrentCurso(null)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleCreate = () => {
    resetForm()
    setModal(true)
  }

  const handleEdit = (curso) => {
    setCurrentCurso(curso)
    setFormData({
      nombre: curso.nombre,
      descripcion: curso.descripcion || '',
      fechaInicio: curso.fechaInicio?.split('T')[0] || '',
      fechaFin: curso.fechaFin?.split('T')[0] || '',
      mentorId: curso.mentorId || ''
    })
    setEditMode(true)
    setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = {
        ...formData,
        mentorId: formData.mentorId ? parseInt(formData.mentorId) : null
      }
      if (editMode) {
        await cursosService.update(currentCurso.id, data)
        Swal.fire('Éxito', 'Curso actualizado correctamente', 'success')
      } else {
        await cursosService.create(data)
        Swal.fire('Éxito', 'Curso creado correctamente', 'success')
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
        await cursosService.delete(id)
        Swal.fire('Eliminado', 'El curso ha sido eliminado', 'success')
        loadData()
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar el curso', 'error')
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
          <h2 className="page-title mb-1">Cursos</h2>
          <p className="page-subtitle mb-0">Administra los programas de capacitacion</p>
        </div>
        {canEdit && <Button color="primary" onClick={handleCreate}>+ Nuevo Curso</Button>}
      </div>

      <Card>
        <CardHeader><strong>Lista de Cursos</strong></CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-center py-5"><Spinner color="primary" /></div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Fecha Inicio</th>
                  <th>Fecha Fin</th>
                  <th>Mentor</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cursos.length === 0 ? (
                  <tr><td colSpan="7" className="text-center text-muted">No hay cursos registrados</td></tr>
                ) : (
                  cursos.map((curso) => (
                    <tr key={curso.id}>
                      <td>{curso.id}</td>
                      <td>{curso.nombre}</td>
                      <td>{curso.descripcion?.substring(0, 50)}...</td>
                      <td>{formatDate(curso.fechaInicio)}</td>
                      <td>{formatDate(curso.fechaFin)}</td>
                      <td>{curso.mentorNombre || '-'}</td>
                      <td>
                        <Button color="info" size="sm" className="me-2" onClick={() => navigate(`/cursos/${curso.id}/actividades`)} title="Ver Actividades">Actividades</Button>
                        {canEdit && (
                          <>
                            <Button color="warning" size="sm" className="me-2" onClick={() => handleEdit(curso)}>Editar</Button>
                            <Button color="danger" size="sm" onClick={() => handleDelete(curso.id)}>Eliminar</Button>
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

      <Modal isOpen={modal} toggle={toggle} size="lg">
        <ModalHeader toggle={toggle}>{editMode ? 'Editar Curso' : 'Nuevo Curso'}</ModalHeader>
        <Form onSubmit={handleSubmit}>
          <ModalBody>
            <FormGroup>
              <Label for="nombre">Nombre *</Label>
              <Input type="text" name="nombre" id="nombre" value={formData.nombre} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="descripcion">Descripción</Label>
              <Input type="textarea" name="descripcion" id="descripcion" value={formData.descripcion} onChange={handleChange} rows={3} />
            </FormGroup>
            <div className="row">
              <div className="col-md-6">
                <FormGroup>
                  <Label for="fechaInicio">Fecha Inicio</Label>
                  <Input type="date" name="fechaInicio" id="fechaInicio" value={formData.fechaInicio} onChange={handleChange} />
                </FormGroup>
              </div>
              <div className="col-md-6">
                <FormGroup>
                  <Label for="fechaFin">Fecha Fin</Label>
                  <Input type="date" name="fechaFin" id="fechaFin" value={formData.fechaFin} onChange={handleChange} />
                </FormGroup>
              </div>
            </div>
            <FormGroup>
              <Label for="mentorId">Mentor</Label>
              <Input type="select" name="mentorId" id="mentorId" value={formData.mentorId} onChange={handleChange}>
                <option value="">Seleccionar mentor...</option>
                {mentores.map(m => <option key={m.id} value={m.id}>{m.nombre} {m.apellidoPaterno}</option>)}
              </Input>
            </FormGroup>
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

export default Cursos
