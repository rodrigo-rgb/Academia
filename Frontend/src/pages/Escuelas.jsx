import { useState, useEffect } from 'react'
import { Card, CardBody, CardHeader, Table, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Spinner } from 'reactstrap'
import { escuelasService } from '../services/api'
import Swal from 'sweetalert2'

const Escuelas = () => {
  const [escuelas, setEscuelas] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [currentEscuela, setCurrentEscuela] = useState(null)
  const [formData, setFormData] = useState({
    nombre: '',
    direccion: '',
    telefono: '',
    email: ''
  })

  useEffect(() => {
    loadEscuelas()
  }, [])

  const loadEscuelas = async () => {
    try {
      setLoading(true)
      const response = await escuelasService.getAll()
      setEscuelas(response.data || [])
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar las escuelas', 'error')
    } finally {
      setLoading(false)
    }
  }

  const toggle = () => {
    setModal(!modal)
    if (modal) {
      resetForm()
    }
  }

  const resetForm = () => {
    setFormData({ nombre: '', direccion: '', telefono: '', email: '' })
    setEditMode(false)
    setCurrentEscuela(null)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleCreate = () => {
    resetForm()
    setModal(true)
  }

  const handleEdit = (escuela) => {
    setCurrentEscuela(escuela)
    setFormData({
      nombre: escuela.nombre,
      direccion: escuela.direccion || '',
      telefono: escuela.telefono || '',
      email: escuela.email || ''
    })
    setEditMode(true)
    setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editMode) {
        await escuelasService.update(currentEscuela.id, formData)
        Swal.fire('Éxito', 'Escuela actualizada correctamente', 'success')
      } else {
        await escuelasService.create(formData)
        Swal.fire('Éxito', 'Escuela creada correctamente', 'success')
      }
      toggle()
      loadEscuelas()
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
        await escuelasService.delete(id)
        Swal.fire('Eliminado', 'La escuela ha sido eliminada', 'success')
        loadEscuelas()
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar la escuela', 'error')
      }
    }
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="page-title mb-1">Escuelas</h2>
          <p className="page-subtitle mb-0">Administra las instituciones educativas</p>
        </div>
        <Button color="primary" onClick={handleCreate}>
          + Nueva Escuela
        </Button>
      </div>

      <Card>
        <CardHeader>
          <strong>Lista de Escuelas</strong>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-center py-5">
              <Spinner color="primary" />
            </div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Dirección</th>
                  <th>Teléfono</th>
                  <th>Email</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {escuelas.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted">
                      No hay escuelas registradas
                    </td>
                  </tr>
                ) : (
                  escuelas.map((escuela) => (
                    <tr key={escuela.id}>
                      <td>{escuela.id}</td>
                      <td>{escuela.nombre}</td>
                      <td>{escuela.direccion}</td>
                      <td>{escuela.telefono}</td>
                      <td>{escuela.email}</td>
                      <td>
                        <Button color="warning" size="sm" className="me-2" onClick={() => handleEdit(escuela)}>
                          Editar
                        </Button>
                        <Button color="danger" size="sm" onClick={() => handleDelete(escuela.id)}>
                          Eliminar
                        </Button>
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
        <ModalHeader toggle={toggle}>
          {editMode ? 'Editar Escuela' : 'Nueva Escuela'}
        </ModalHeader>
        <Form onSubmit={handleSubmit}>
          <ModalBody>
            <FormGroup>
              <Label for="nombre">Nombre *</Label>
              <Input type="text" name="nombre" id="nombre" value={formData.nombre} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="direccion">Dirección</Label>
              <Input type="text" name="direccion" id="direccion" value={formData.direccion} onChange={handleChange} />
            </FormGroup>
            <FormGroup>
              <Label for="telefono">Teléfono</Label>
              <Input type="text" name="telefono" id="telefono" value={formData.telefono} onChange={handleChange} />
            </FormGroup>
            <FormGroup>
              <Label for="email">Email</Label>
              <Input type="email" name="email" id="email" value={formData.email} onChange={handleChange} />
            </FormGroup>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={toggle}>Cancelar</Button>
            <Button color="primary" type="submit">
              {editMode ? 'Actualizar' : 'Crear'}
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  )
}

export default Escuelas
