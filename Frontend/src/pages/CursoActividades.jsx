import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardBody, CardHeader, Table, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Spinner, Badge } from 'reactstrap'
import { actividadesService, cursosService } from '../services/api'
import Swal from 'sweetalert2'

const CursoActividades = () => {
  const { cursoId } = useParams()
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const userRole = user.role || ''
  const canEdit = userRole === 'Admin' || userRole === 'Mentor'
  
  const [curso, setCurso] = useState(null)
  const [actividades, setActividades] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [currentActividad, setCurrentActividad] = useState(null)
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    fechaLimite: '',
    puntosMaximos: ''
  })

  useEffect(() => {
    loadData()
  }, [cursoId])

  const loadData = async () => {
    try {
      setLoading(true)
      const [cursoRes, actividadesRes] = await Promise.all([
        cursosService.getById(cursoId),
        actividadesService.getByCurso(cursoId).catch(() => ({ data: [] }))
      ])
      setCurso(cursoRes.data)
      setActividades(actividadesRes.data || [])
    } catch (error) {
      // Si falla obtener por curso, intenta obtener todas y filtrar
      try {
        const cursoRes = await cursosService.getById(cursoId)
        const allActividades = await actividadesService.getAll()
        setCurso(cursoRes.data)
        setActividades(allActividades.data?.filter(a => a.cursoId === parseInt(cursoId)) || [])
      } catch (err) {
        Swal.fire('Error', 'No se pudieron cargar los datos', 'error')
      }
    } finally {
      setLoading(false)
    }
  }

  const toggle = () => {
    setModal(!modal)
    if (modal) resetForm()
  }

  const resetForm = () => {
    setFormData({ titulo: '', descripcion: '', fechaLimite: '', puntosMaximos: '' })
    setEditMode(false)
    setCurrentActividad(null)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleCreate = () => {
    resetForm()
    setModal(true)
  }

  const handleEdit = (actividad) => {
    setCurrentActividad(actividad)
    setFormData({
      titulo: actividad.titulo,
      descripcion: actividad.descripcion || '',
      fechaLimite: actividad.fechaLimite?.split('T')[0] || '',
      puntosMaximos: actividad.puntosMaximos || ''
    })
    setEditMode(true)
    setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = {
        ...formData,
        cursoId: parseInt(cursoId),
        puntosMaximos: formData.puntosMaximos ? parseInt(formData.puntosMaximos) : 0
      }
      if (editMode) {
        await actividadesService.update(currentActividad.id, data)
        Swal.fire('Éxito', 'Actividad actualizada correctamente', 'success')
      } else {
        await actividadesService.create(data)
        Swal.fire('Éxito', 'Actividad creada correctamente', 'success')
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
        await actividadesService.delete(id)
        Swal.fire('Eliminado', 'La actividad ha sido eliminada', 'success')
        loadData()
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar la actividad', 'error')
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
          <Button color="link" className="p-0 me-3" onClick={() => navigate('/cursos')}>
            ← Volver a Cursos
          </Button>
          <h2 className="page-title mb-0 d-inline">
            Actividades del Curso
          </h2>
          {curso && (
            <Badge color="primary" className="ms-3" style={{ fontSize: '0.9rem' }}>
              {curso.nombre}
            </Badge>
          )}
        </div>
        {canEdit && <Button color="primary" onClick={handleCreate}>+ Nueva Actividad</Button>}
      </div>

      <Card>
        <CardHeader>
          <strong>Lista de Actividades</strong>
          {curso && <span className="text-muted ms-2">- {curso.nombre}</span>}
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-center py-5"><Spinner color="primary" /></div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Título</th>
                  <th>Descripción</th>
                  <th>Fecha Límite</th>
                  <th>Puntos Máximos</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {actividades.length === 0 ? (
                  <tr><td colSpan="6" className="text-center text-muted">No hay actividades para este curso</td></tr>
                ) : (
                  actividades.map((actividad) => (
                    <tr key={actividad.id}>
                      <td>{actividad.id}</td>
                      <td>{actividad.titulo}</td>
                      <td>{actividad.descripcion?.substring(0, 50) || '-'}{actividad.descripcion?.length > 50 ? '...' : ''}</td>
                      <td>{formatDate(actividad.fechaLimite)}</td>
                      <td>{actividad.puntosMaximos || '-'}</td>
                      <td>
                        {canEdit && (
                          <>
                            <Button color="warning" size="sm" className="me-2" onClick={() => handleEdit(actividad)}>Editar</Button>
                            <Button color="danger" size="sm" onClick={() => handleDelete(actividad.id)}>Eliminar</Button>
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
        <ModalHeader toggle={toggle}>{editMode ? 'Editar Actividad' : 'Nueva Actividad'}</ModalHeader>
        <Form onSubmit={handleSubmit}>
          <ModalBody>
            <FormGroup>
              <Label for="titulo">Título *</Label>
              <Input type="text" name="titulo" id="titulo" value={formData.titulo} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="descripcion">Descripción</Label>
              <Input type="textarea" name="descripcion" id="descripcion" value={formData.descripcion} onChange={handleChange} rows={3} />
            </FormGroup>
            <FormGroup>
              <Label for="fechaLimite">Fecha Límite</Label>
              <Input type="date" name="fechaLimite" id="fechaLimite" value={formData.fechaLimite} onChange={handleChange} />
            </FormGroup>
            <FormGroup>
              <Label for="puntosMaximos">Puntos Máximos</Label>
              <Input type="number" name="puntosMaximos" id="puntosMaximos" value={formData.puntosMaximos} onChange={handleChange} min="0" />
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

export default CursoActividades
