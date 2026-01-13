import { useState, useEffect } from 'react'
import { Card, CardBody, CardHeader, Table, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Spinner, Badge } from 'reactstrap'
import { asistenciasService, alumnosService, sesionesService } from '../services/api'
import Swal from 'sweetalert2'

const Asistencias = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const userRole = user.role || ''
  const canEdit = userRole === 'Admin' || userRole === 'Mentor'
  
  const [asistencias, setAsistencias] = useState([])
  const [alumnos, setAlumnos] = useState([])
  const [sesiones, setSesiones] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [currentAsistencia, setCurrentAsistencia] = useState(null)
  const [formData, setFormData] = useState({
    alumnoId: '',
    sesionId: '',
    presente: true,
    observaciones: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [asistenciasRes, alumnosRes, sesionesRes] = await Promise.all([
        asistenciasService.getAll(),
        alumnosService.getAll(),
        sesionesService.getAll()
      ])
      setAsistencias(asistenciasRes.data || [])
      setAlumnos(alumnosRes.data || [])
      setSesiones(sesionesRes.data || [])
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
    setFormData({ alumnoId: '', sesionId: '', presente: true, observaciones: '' })
    setEditMode(false)
    setCurrentAsistencia(null)
  }

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setFormData({ ...formData, [e.target.name]: value })
  }

  const handleCreate = () => {
    resetForm()
    setModal(true)
  }

  const handleEdit = (asistencia) => {
    setCurrentAsistencia(asistencia)
    setFormData({
      alumnoId: asistencia.alumnoId || '',
      sesionId: asistencia.sesionId || '',
      presente: asistencia.presente ?? true,
      observaciones: asistencia.observaciones || ''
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
        sesionId: parseInt(formData.sesionId)
      }
      if (editMode) {
        await asistenciasService.update(currentAsistencia.id, data)
        Swal.fire('Éxito', 'Asistencia actualizada correctamente', 'success')
      } else {
        await asistenciasService.create(data)
        Swal.fire('Éxito', 'Asistencia registrada correctamente', 'success')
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
        await asistenciasService.delete(id)
        Swal.fire('Eliminado', 'La asistencia ha sido eliminada', 'success')
        loadData()
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar la asistencia', 'error')
      }
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="page-title mb-1">Asistencias</h2>
          <p className="page-subtitle mb-0">Control de asistencia a las sesiones</p>
        </div>
        {canEdit && <Button color="primary" onClick={handleCreate}>+ Nueva Asistencia</Button>}
      </div>

      <Card>
        <CardHeader><strong>Lista de Asistencias</strong></CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-center py-5"><Spinner color="primary" /></div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Alumno</th>
                  <th>Sesión</th>
                  <th>Presente</th>
                  <th>Observaciones</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {asistencias.length === 0 ? (
                  <tr><td colSpan="6" className="text-center text-muted">No hay asistencias registradas</td></tr>
                ) : (
                  asistencias.map((asistencia) => (
                    <tr key={asistencia.id}>
                      <td>{asistencia.id}</td>
                      <td>{asistencia.alumnoNombre || '-'}</td>
                      <td>{asistencia.sesionTitulo || '-'}</td>
                      <td>
                        <Badge color={asistencia.presente ? 'success' : 'danger'}>
                          {asistencia.presente ? 'Sí' : 'No'}
                        </Badge>
                      </td>
                      <td>{asistencia.observaciones || '-'}</td>
                      <td>
                        {canEdit && (
                          <>
                            <Button color="warning" size="sm" className="me-2" onClick={() => handleEdit(asistencia)}>Editar</Button>
                            <Button color="danger" size="sm" onClick={() => handleDelete(asistencia.id)}>Eliminar</Button>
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
        <ModalHeader toggle={toggle}>{editMode ? 'Editar Asistencia' : 'Nueva Asistencia'}</ModalHeader>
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
              <Label for="sesionId">Sesión *</Label>
              <Input type="select" name="sesionId" id="sesionId" value={formData.sesionId} onChange={handleChange} required>
                <option value="">Seleccionar sesión...</option>
                {sesiones.map(s => <option key={s.id} value={s.id}>{s.titulo}</option>)}
              </Input>
            </FormGroup>
            <FormGroup check className="mb-3">
              <Label check>
                <Input type="checkbox" name="presente" checked={formData.presente} onChange={handleChange} />{' '}
                Presente
              </Label>
            </FormGroup>
            <FormGroup>
              <Label for="observaciones">Observaciones</Label>
              <Input type="textarea" name="observaciones" id="observaciones" value={formData.observaciones} onChange={handleChange} rows={2} />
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

export default Asistencias
