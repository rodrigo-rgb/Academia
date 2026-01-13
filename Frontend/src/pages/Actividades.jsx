import { useState, useEffect } from 'react'
import { Card, CardBody, CardHeader, Table, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Spinner } from 'reactstrap'
import { actividadesService, cursosService } from '../services/api'
import Swal from 'sweetalert2'

const Actividades = () => {
  const [actividades, setActividades] = useState([])
  const [cursos, setCursos] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [currentActividad, setCurrentActividad] = useState(null)
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    fechaLimite: '',
    puntosMaximos: 100,
    cursoId: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [actividadesRes, cursosRes] = await Promise.all([
        actividadesService.getAll(),
        cursosService.getAll()
      ])
      setActividades(actividadesRes.data || [])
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
    setFormData({ titulo: '', descripcion: '', fechaLimite: '', puntosMaximos: 100, cursoId: '' })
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
      puntosMaximos: actividad.puntosMaximos || 100,
      cursoId: actividad.cursoId || ''
    })
    setEditMode(true)
    setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = {
        ...formData,
        cursoId: parseInt(formData.cursoId),
        puntosMaximos: parseInt(formData.puntosMaximos) || 100,
        fechaLimite: formData.fechaLimite || null
      }
      if (editMode) {
        await actividadesService.update(currentActividad.id, data)
        Swal.fire('Exito', 'Actividad actualizada correctamente', 'success')
      } else {
        await actividadesService.create(data)
        Swal.fire('Exito', 'Actividad creada correctamente', 'success')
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
          <h2 className="page-title mb-1">Actividades</h2>
          <p className="page-subtitle mb-0">Gestiona las tareas y evaluaciones de los cursos</p>
        </div>
        <Button color="primary" onClick={handleCreate}>+ Nueva Actividad</Button>
      </div>

      <Card>
        <CardHeader><strong>Lista de Actividades</strong></CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-center py-5"><Spinner color="primary" /></div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Titulo</th>
                  <th>Curso</th>
                  <th>Fecha Limite</th>
                  <th>Puntos</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {actividades.length === 0 ? (
                  <tr><td colSpan="6" className="text-center text-muted">No hay actividades registradas</td></tr>
                ) : (
                  actividades.map((actividad) => (
                    <tr key={actividad.id}>
                      <td>{actividad.id}</td>
                      <td>{actividad.titulo}</td>
                      <td>{actividad.cursoNombre || '-'}</td>
                      <td>{formatDate(actividad.fechaLimite)}</td>
                      <td>{actividad.puntosMaximos || '-'}</td>
                      <td>
                        <Button color="warning" size="sm" className="me-2" onClick={() => handleEdit(actividad)}>Editar</Button>
                        <Button color="danger" size="sm" onClick={() => handleDelete(actividad.id)}>Eliminar</Button>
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
              <Label for="titulo">Titulo *</Label>
              <Input type="text" name="titulo" id="titulo" value={formData.titulo} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="descripcion">Descripcion</Label>
              <Input type="textarea" name="descripcion" id="descripcion" value={formData.descripcion} onChange={handleChange} rows={3} />
            </FormGroup>
            <FormGroup>
              <Label for="cursoId">Curso *</Label>
              <Input type="select" name="cursoId" id="cursoId" value={formData.cursoId} onChange={handleChange} required>
                <option value="">Seleccionar curso...</option>
                {cursos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </Input>
            </FormGroup>
            <FormGroup>
              <Label for="fechaLimite">Fecha Limite</Label>
              <Input type="date" name="fechaLimite" id="fechaLimite" value={formData.fechaLimite} onChange={handleChange} />
            </FormGroup>
            <FormGroup>
              <Label for="puntosMaximos">Puntos Maximos</Label>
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

export default Actividades
