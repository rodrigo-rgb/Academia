import { useState, useEffect } from 'react'
import { Card, CardBody, CardHeader, Table, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Spinner, Alert } from 'reactstrap'
import { alumnosService, escuelasService, authService } from '../services/api'
import Swal from 'sweetalert2'

const Alumnos = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const userRole = user.role || ''
  const canEdit = userRole === 'Admin' || userRole === 'Mentor'
  const isAdmin = userRole === 'Admin'
  
  const [alumnos, setAlumnos] = useState([])
  const [escuelas, setEscuelas] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [currentAlumno, setCurrentAlumno] = useState(null)
  const [formData, setFormData] = useState({
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    email: '',
    matricula: '',
    telefono: '',
    escuelaId: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [alumnosRes, escuelasRes] = await Promise.all([
        alumnosService.getAll(),
        escuelasService.getAll()
      ])
      setAlumnos(alumnosRes.data || [])
      setEscuelas(escuelasRes.data || [])
      
      // Cargar usuarios disponibles solo si es Admin
      if (isAdmin) {
        try {
          const usuariosRes = await authService.getUsersForAlumnos()
          setUsuarios(usuariosRes.data || [])
        } catch (err) {
          console.error('Error loading users:', err)
        }
      }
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
    setFormData({ nombre: '', apellidoPaterno: '', apellidoMaterno: '', email: '', matricula: '', telefono: '', escuelaId: '' })
    setEditMode(false)
    setCurrentAlumno(null)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleCreate = () => {
    resetForm()
    setModal(true)
  }

  const handleEdit = (alumno) => {
    setCurrentAlumno(alumno)
    setFormData({
      nombre: alumno.nombre,
      apellidoPaterno: alumno.apellidoPaterno || '',
      apellidoMaterno: alumno.apellidoMaterno || '',
      email: alumno.email || '',
      matricula: alumno.matricula || '',
      telefono: alumno.telefono || '',
      escuelaId: alumno.escuelaId || ''
    })
    setEditMode(true)
    setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = { 
        ...formData, 
        escuelaId: parseInt(formData.escuelaId)
      }
      if (editMode) {
        await alumnosService.update(currentAlumno.id, data)
        Swal.fire('Éxito', 'Alumno actualizado correctamente', 'success')
      } else {
        await alumnosService.create(data)
        Swal.fire('Éxito', 'Alumno creado correctamente', 'success')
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
        await alumnosService.delete(id)
        Swal.fire('Eliminado', 'El alumno ha sido eliminado', 'success')
        loadData()
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar el alumno', 'error')
      }
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="page-title mb-1">Alumnos</h2>
          <p className="page-subtitle mb-0">Gestiona los alumnos registrados en el sistema</p>
        </div>
        {canEdit && <Button color="primary" onClick={handleCreate}>+ Nuevo Alumno</Button>}
      </div>

      <Card>
        <CardHeader><strong>Lista de Alumnos</strong></CardHeader>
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
                  <th>Apellido Materno</th>
                  <th>Email</th>
                  <th>Matricula</th>
                  <th>Escuela</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {alumnos.length === 0 ? (
                  <tr><td colSpan="8" className="text-center text-muted">No hay alumnos registrados</td></tr>
                ) : (
                  alumnos.map((alumno) => (
                    <tr key={alumno.id}>
                      <td>{alumno.id}</td>
                      <td>{alumno.nombre}</td>
                      <td>{alumno.apellidoPaterno}</td>
                      <td>{alumno.apellidoMaterno || '-'}</td>
                      <td>{alumno.email}</td>
                      <td>{alumno.matricula || '-'}</td>
                      <td>{alumno.escuelaNombre || '-'}</td>
                      <td>
                        {canEdit && (
                          <>
                            <Button color="warning" size="sm" className="me-2" onClick={() => handleEdit(alumno)}>Editar</Button>
                            <Button color="danger" size="sm" onClick={() => handleDelete(alumno.id)}>Eliminar</Button>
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
        <ModalHeader toggle={toggle}>{editMode ? 'Editar Alumno' : 'Nuevo Alumno'}</ModalHeader>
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
              {!editMode && <small className="text-muted">Se creara una cuenta con este correo y contrasena temporal</small>}
            </FormGroup>
            <FormGroup>
              <Label for="matricula">Matricula</Label>
              <Input type="text" name="matricula" id="matricula" value={formData.matricula} onChange={handleChange} />
            </FormGroup>
            <FormGroup>
              <Label for="telefono">Telefono</Label>
              <Input type="text" name="telefono" id="telefono" value={formData.telefono} onChange={handleChange} />
            </FormGroup>
            <FormGroup>
              <Label for="escuelaId">Escuela *</Label>
              <Input type="select" name="escuelaId" id="escuelaId" value={formData.escuelaId} onChange={handleChange} required>
                <option value="">Seleccionar escuela...</option>
                {escuelas.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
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

export default Alumnos
