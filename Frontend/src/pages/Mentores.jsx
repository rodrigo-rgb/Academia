import { useState, useEffect } from 'react'
import { Card, CardBody, CardHeader, Table, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Spinner } from 'reactstrap'
import { mentoresService, authService } from '../services/api'
import Swal from 'sweetalert2'

const Mentores = () => {
  const userRole = localStorage.getItem('role') || ''
  const isAdmin = userRole === 'Admin'
  
  console.log('Role from localStorage:', userRole, 'isAdmin:', isAdmin)
  
  const [mentores, setMentores] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [currentMentor, setCurrentMentor] = useState(null)
  const [formData, setFormData] = useState({
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    email: '',
    telefono: '',
    especialidad: '',
    userId: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const mentoresRes = await mentoresService.getAll()
      console.log('Mentores loaded:', mentoresRes.data)
      setMentores(mentoresRes.data || [])
      
      // Cargar usuarios disponibles solo si es Admin
      console.log('Checking isAdmin for loading users:', isAdmin)
      if (isAdmin) {
        try {
          const usuariosRes = await authService.getUsersForMentores()
          console.log('Users for mentores:', usuariosRes.data)
          setUsuarios(usuariosRes.data || [])
        } catch (err) {
          console.error('Error loading users:', err)
        }
      }
    } catch (error) {
      console.error('Error loading mentores:', error)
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
    setFormData({ nombre: '', apellidoPaterno: '', apellidoMaterno: '', email: '', telefono: '', especialidad: '', userId: '' })
    setEditMode(false)
    setCurrentMentor(null)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleCreate = () => {
    resetForm()
    setModal(true)
  }

  const handleEdit = (mentor) => {
    setCurrentMentor(mentor)
    setFormData({
      nombre: mentor.nombre,
      apellidoPaterno: mentor.apellidoPaterno || '',
      apellidoMaterno: mentor.apellidoMaterno || '',
      email: mentor.email || '',
      telefono: mentor.telefono || '',
      especialidad: mentor.especialidad || '',
      userId: mentor.userId || ''
    })
    setEditMode(true)
    setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = { 
        ...formData, 
        userId: formData.userId ? parseInt(formData.userId) : null
      }
      console.log('Submitting data:', data, 'editMode:', editMode, 'currentMentor:', currentMentor)
      if (editMode) {
        const response = await mentoresService.update(currentMentor.id, data)
        console.log('Update response:', response)
        Swal.fire('Éxito', 'Mentor actualizado correctamente', 'success')
      } else {
        const response = await mentoresService.create(data)
        console.log('Create response:', response)
        Swal.fire('Éxito', 'Mentor creado correctamente', 'success')
      }
      toggle()
      loadData()
    } catch (error) {
      console.error('Submit error:', error.response?.data || error)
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
        await mentoresService.delete(id)
        Swal.fire('Eliminado', 'El mentor ha sido eliminado', 'success')
        loadData()
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar el mentor', 'error')
      }
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="page-title mb-1">Mentores</h2>
          <p className="page-subtitle mb-0">Gestiona el equipo de instructores</p>
        </div>
        <Button color="primary" onClick={handleCreate}>+ Nuevo Mentor</Button>
      </div>

      <Card>
        <CardHeader><strong>Lista de Mentores</strong></CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-center py-5"><Spinner color="primary" /></div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Apellido Paterno</th>
                  <th>Email</th>
                  <th>Especialidad</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {mentores.length === 0 ? (
                  <tr><td colSpan="6" className="text-center text-muted">No hay mentores registrados</td></tr>
                ) : (
                  mentores.map((mentor) => (
                    <tr key={mentor.id}>
                      <td>{mentor.id}</td>
                      <td>{mentor.nombre}</td>
                      <td>{mentor.apellidoPaterno}</td>
                      <td>{mentor.email}</td>
                      <td>{mentor.especialidad}</td>
                      <td>
                        <Button color="warning" size="sm" className="me-2" onClick={() => handleEdit(mentor)}>Editar</Button>
                        <Button color="danger" size="sm" onClick={() => handleDelete(mentor.id)}>Eliminar</Button>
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
        <ModalHeader toggle={toggle}>{editMode ? 'Editar Mentor' : 'Nuevo Mentor'}</ModalHeader>
        <Form onSubmit={handleSubmit}>
          <ModalBody>
            <FormGroup>
              <Label for="nombre">Nombre *</Label>
              <Input type="text" name="nombre" id="nombre" value={formData.nombre} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="apellidoPaterno">Apellido Paterno *</Label>
              <Input type="text" name="apellidoPaterno" id="apellidoPaterno" value={formData.apellidoPaterno} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="apellidoMaterno">Apellido Materno</Label>
              <Input type="text" name="apellidoMaterno" id="apellidoMaterno" value={formData.apellidoMaterno} onChange={handleChange} />
            </FormGroup>
            <FormGroup>
              <Label for="email">Email *</Label>
              <Input type="email" name="email" id="email" value={formData.email} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="telefono">Teléfono</Label>
              <Input type="text" name="telefono" id="telefono" value={formData.telefono} onChange={handleChange} />
            </FormGroup>
            <FormGroup>
              <Label for="especialidad">Especialidad</Label>
              <Input type="text" name="especialidad" id="especialidad" value={formData.especialidad} onChange={handleChange} />
            </FormGroup>
            {isAdmin && (
              <FormGroup>
                <Label for="userId">Vincular a Usuario (opcional)</Label>
                <Input type="select" name="userId" id="userId" value={formData.userId} onChange={handleChange}>
                  <option value="">Sin vincular</option>
                  {usuarios.map(u => <option key={u.id} value={u.id}>{u.email}</option>)}
                  {editMode && formData.userId && !usuarios.find(u => u.id === parseInt(formData.userId)) && (
                    <option value={formData.userId}>Usuario actual vinculado</option>
                  )}
                </Input>
                <small className="text-muted">Permite al usuario iniciar sesión como este mentor</small>
              </FormGroup>
            )}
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

export default Mentores
