import { useState, useEffect } from 'react';
import { Card, CardBody, CardHeader, Table, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Alert } from 'reactstrap';
import Swal from 'sweetalert2';
import api, { authService } from '../services/api';

const Entregas = () => {
  const [entregas, setEntregas] = useState([]);
  const [actividades, setActividades] = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [modal, setModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [formData, setFormData] = useState({
    id: 0,
    actividadId: '',
    alumnoId: '',
    archivoUrl: '',
    comentarios: ''
  });

  const userRole = localStorage.getItem('role');
  const isAlumno = userRole === 'Alumno';
  const canEdit = userRole === 'Admin' || userRole === 'Mentor';

  useEffect(() => {
    loadEntregas();
    loadActividades();
    loadAlumnos();
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const response = await authService.getProfile();
      setUserProfile(response.data);
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  };

  const loadEntregas = async () => {
    try {
      const response = await api.get('/entregas');
      let data = response.data;
      
      // Si es alumno, filtrar solo sus entregas
      if (isAlumno && userProfile?.id) {
        data = data.filter(e => e.alumnoId === userProfile.id);
      }
      
      setEntregas(data);
    } catch (error) {
      console.error('Error loading entregas:', error);
    }
  };

  // Recargar entregas cuando se obtenga el perfil del usuario
  useEffect(() => {
    if (userProfile && isAlumno) {
      loadEntregas();
    }
  }, [userProfile]);

  const loadActividades = async () => {
    try {
      const response = await api.get('/actividades');
      setActividades(response.data);
    } catch (error) {
      console.error('Error loading actividades:', error);
    }
  };

  const loadAlumnos = async () => {
    try {
      const response = await api.get('/alumnos');
      setAlumnos(response.data);
    } catch (error) {
      console.error('Error loading alumnos:', error);
    }
  };

  const toggle = () => setModal(!modal);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const openCreateModal = () => {
    // Si es alumno y no tiene perfil vinculado, mostrar error
    if (isAlumno && (!userProfile || !userProfile.id)) {
      Swal.fire('Error', 'Tu usuario no está vinculado a un registro de alumno. Contacta al administrador.', 'error');
      return;
    }

    setIsEdit(false);
    setFormData({
      id: 0,
      actividadId: '',
      alumnoId: isAlumno ? userProfile.id : '', // Auto-asignar si es alumno
      archivoUrl: '',
      comentarios: ''
    });
    toggle();
  };

  const openEditModal = (entrega) => {
    setIsEdit(true);
    setFormData({
      id: entrega.id,
      actividadId: entrega.actividadId,
      alumnoId: entrega.alumnoId,
      archivoUrl: entrega.archivoUrl || '',
      comentarios: entrega.comentarios || ''
    });
    toggle();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = {
        actividadId: parseInt(formData.actividadId),
        alumnoId: parseInt(formData.alumnoId),
        archivoUrl: formData.archivoUrl,
        comentarios: formData.comentarios
      };

      if (isEdit) {
        await api.patch(`/entregas/${formData.id}`, dataToSend);
        Swal.fire('Actualizado', 'La entrega ha sido actualizada', 'success');
      } else {
        await api.post('/entregas', dataToSend);
        Swal.fire('Creado', 'La entrega ha sido registrada', 'success');
      }
      toggle();
      loadEntregas();
    } catch (error) {
      Swal.fire('Error', 'Ha ocurrido un error', 'error');
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Esta seguro?',
      text: 'No podra revertir esta accion',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Si, eliminar'
    });

    if (result.isConfirmed) {
      try {
        await api.delete(`/entregas/${id}`);
        Swal.fire('Eliminado', 'La entrega ha sido eliminada', 'success');
        loadEntregas();
      } catch (error) {
        Swal.fire('Error', 'Ha ocurrido un error', 'error');
      }
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="page-title mb-1">Entregas</h2>
          <p className="page-subtitle mb-0">Seguimiento de trabajos y actividades entregadas</p>
        </div>
        <Button color="primary" onClick={openCreateModal} disabled={isAlumno && (!userProfile || !userProfile.id)}>
          + Nueva Entrega
        </Button>
      </div>
      
      {isAlumno && userProfile && (
        <Alert color="info" className="mb-3">
          <strong>Alumno:</strong> {userProfile.nombre} | <strong>Escuela:</strong> {userProfile.escuela || 'No asignada'}
        </Alert>
      )}
      
      {isAlumno && (!userProfile || !userProfile.id) && (
        <Alert color="warning" className="mb-3">
          Tu usuario no esta vinculado a un registro de alumno. Contacta al administrador para poder realizar entregas.
        </Alert>
      )}

      <Card>
        <CardHeader><strong>Lista de Entregas</strong></CardHeader>
        <CardBody>
          <Table responsive hover>
        <thead>
          <tr>
            <th>ID</th>
            <th>Actividad</th>
            {!isAlumno && <th>Alumno</th>}
            <th>Fecha Entrega</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {entregas.map((entrega) => (
            <tr key={entrega.id}>
              <td>{entrega.id}</td>
              <td>{entrega.actividadTitulo}</td>
              {!isAlumno && <td>{entrega.alumnoNombre}</td>}
              <td>{new Date(entrega.fechaEntrega).toLocaleString()}</td>
              <td>
                {canEdit && (
                  <>
                    <Button color="warning" size="sm" onClick={() => openEditModal(entrega)} className="me-2">
                      Editar
                    </Button>
                    <Button color="danger" size="sm" onClick={() => handleDelete(entrega.id)}>
                      Eliminar
                    </Button>
                  </>
                )}
                {isAlumno && (
                  <Button color="info" size="sm" onClick={() => openEditModal(entrega)}>
                    Ver/Modificar
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
        </CardBody>
      </Card>

      <Modal isOpen={modal} toggle={toggle}>
        <ModalHeader toggle={toggle}>{isEdit ? 'Editar Entrega' : 'Nueva Entrega'}</ModalHeader>
        <Form onSubmit={handleSubmit}>
          <ModalBody>
            <FormGroup>
              <Label for="actividadId">Actividad</Label>
              <Input type="select" name="actividadId" id="actividadId" value={formData.actividadId} onChange={handleInputChange} required disabled={isAlumno && isEdit}>
                <option value="">Seleccione una actividad</option>
                {actividades.map((a) => (
                  <option key={a.id} value={a.id}>{a.titulo}</option>
                ))}
              </Input>
            </FormGroup>
            
            {/* Solo mostrar selector de alumno si NO es un alumno logueado */}
            {!isAlumno ? (
              <FormGroup>
                <Label for="alumnoId">Alumno</Label>
                <Input type="select" name="alumnoId" id="alumnoId" value={formData.alumnoId} onChange={handleInputChange} required>
                  <option value="">Seleccione un alumno</option>
                  {alumnos.map((a) => (
                    <option key={a.id} value={a.id}>{a.nombre} {a.apellido}</option>
                  ))}
                </Input>
              </FormGroup>
            ) : (
              <FormGroup>
                <Label>Alumno</Label>
                <Input type="text" value={userProfile?.nombre || 'Cargando...'} disabled />
                <input type="hidden" name="alumnoId" value={formData.alumnoId} />
              </FormGroup>
            )}
            
            <FormGroup>
              <Label for="archivoUrl">URL del Archivo</Label>
              <Input type="text" name="archivoUrl" id="archivoUrl" value={formData.archivoUrl} onChange={handleInputChange} />
            </FormGroup>
            <FormGroup>
              <Label for="comentarios">Comentarios</Label>
              <Input type="textarea" name="comentarios" id="comentarios" value={formData.comentarios} onChange={handleInputChange} />
            </FormGroup>
          </ModalBody>
          <ModalFooter>
            <Button color="primary" type="submit">{isEdit ? 'Actualizar' : 'Crear'}</Button>
            <Button color="secondary" onClick={toggle}>Cancelar</Button>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  );
};

export default Entregas;
