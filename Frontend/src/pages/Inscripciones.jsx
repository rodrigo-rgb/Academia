import { useState, useEffect } from 'react'
import { Card, CardBody, CardHeader, Table, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Spinner, Badge } from 'reactstrap'
import { inscripcionesService, alumnosService, cursosService } from '../services/api'
import Swal from 'sweetalert2'

const Inscripciones = () => {
  const [inscripciones, setInscripciones] = useState([])
  const [alumnos, setAlumnos] = useState([])
  const [cursos, setCursos] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [currentInscripcion, setCurrentInscripcion] = useState(null)
  const [formData, setFormData] = useState({
    alumnoId: '',
    cursoId: '',
    fechaInscripcion: '',
    estado: 'Activo'
  })

  const estados = ['Activo', 'Inactivo', 'Completado', 'Cancelado']

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [inscripcionesRes, alumnosRes, cursosRes] = await Promise.all([
        inscripcionesService.getAll(),
        alumnosService.getAll(),
        cursosService.getAll()
      ])
      setInscripciones(inscripcionesRes.data || [])
      setAlumnos(alumnosRes.data || [])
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
    setFormData({ alumnoId: '', cursoId: '', fechaInscripcion: '', estado: 'Activo' })
    setEditMode(false)
    setCurrentInscripcion(null)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleCreate = () => {
    resetForm()
    setFormData({ ...formData, fechaInscripcion: new Date().toISOString().split('T')[0] })
    setModal(true)
  }

  const handleEdit = (inscripcion) => {
    setCurrentInscripcion(inscripcion)
    setFormData({
      alumnoId: inscripcion.alumnoId || '',
      cursoId: inscripcion.cursoId || '',
      fechaInscripcion: inscripcion.fechaInscripcion?.split('T')[0] || '',
      estado: inscripcion.estado || 'Activo'
    })
    setEditMode(true)
    setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = {
        ...formData,
        alumnoId: parseInt(formData.alumnoId),
        cursoId: parseInt(formData.cursoId)
      }
      if (editMode) {
        await inscripcionesService.update(currentInscripcion.id, data)
        Swal.fire('Éxito', 'Inscripción actualizada correctamente', 'success')
      } else {
        await inscripcionesService.create(data)
        Swal.fire('Éxito', 'Inscripción creada correctamente', 'success')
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
        await inscripcionesService.delete(id)
        Swal.fire('Eliminado', 'La inscripción ha sido eliminada', 'success')
        loadData()
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar la inscripción', 'error')
      }
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('es-ES')
  }

  const getEstadoBadge = (estado) => {
    const colors = { Activo: 'success', Inactivo: 'secondary', Completado: 'primary', Cancelado: 'danger' }
    return <Badge color={colors[estado] || 'secondary'}>{estado}</Badge>
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="page-title mb-1">Inscripciones</h2>
          <p className="page-subtitle mb-0">Gestiona las matrículas de alumnos en cursos</p>
        </div>
        <Button color="primary" onClick={handleCreate}>+ Nueva Inscripcion</Button>
      </div>

      <Card>
        <CardHeader><strong>Lista de Inscripciones</strong></CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-center py-5"><Spinner color="primary" /></div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Alumno</th>
                  <th>Curso</th>
                  <th>Fecha Inscripción</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {inscripciones.length === 0 ? (
                  <tr><td colSpan="6" className="text-center text-muted">No hay inscripciones registradas</td></tr>
                ) : (
                  inscripciones.map((inscripcion) => (
                    <tr key={inscripcion.id}>
                      <td>{inscripcion.id}</td>
                      <td>{inscripcion.alumnoNombre || '-'}</td>
                      <td>{inscripcion.cursoNombre || '-'}</td>
                      <td>{formatDate(inscripcion.fechaInscripcion)}</td>
                      <td>{getEstadoBadge(inscripcion.estado)}</td>
                      <td>
                        <Button color="warning" size="sm" className="me-2" onClick={() => handleEdit(inscripcion)}>Editar</Button>
                        <Button color="danger" size="sm" onClick={() => handleDelete(inscripcion.id)}>Eliminar</Button>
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
        <ModalHeader toggle={toggle}>{editMode ? 'Editar Inscripción' : 'Nueva Inscripción'}</ModalHeader>
        <Form onSubmit={handleSubmit}>
          <ModalBody>
            <FormGroup>
              <Label for="alumnoId">Alumno *</Label>
              <Input type="select" name="alumnoId" id="alumnoId" value={formData.alumnoId} onChange={handleChange} required>
                <option value="">Seleccionar alumno...</option>
                {alumnos.map(a => <option key={a.id} value={a.id}>{a.nombre} {a.apellido}</option>)}
              </Input>
            </FormGroup>
            <FormGroup>
              <Label for="cursoId">Curso *</Label>
              <Input type="select" name="cursoId" id="cursoId" value={formData.cursoId} onChange={handleChange} required>
                <option value="">Seleccionar curso...</option>
                {cursos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </Input>
            </FormGroup>
            <FormGroup>
              <Label for="fechaInscripcion">Fecha de Inscripción</Label>
              <Input type="date" name="fechaInscripcion" id="fechaInscripcion" value={formData.fechaInscripcion} onChange={handleChange} />
            </FormGroup>
            <FormGroup>
              <Label for="estado">Estado</Label>
              <Input type="select" name="estado" id="estado" value={formData.estado} onChange={handleChange}>
                {estados.map(e => <option key={e} value={e}>{e}</option>)}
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

export default Inscripciones
