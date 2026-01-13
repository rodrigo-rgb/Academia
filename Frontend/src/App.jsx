import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'
import CambiarPassword from './pages/Auth/CambiarPassword'
import Home from './pages/Home'
import Perfil from './pages/Perfil'
import Escuelas from './pages/Escuelas'
import Alumnos from './pages/Alumnos'
import Mentores from './pages/Mentores'
import Cursos from './pages/Cursos'
import CursoActividades from './pages/CursoActividades'
import Sesiones from './pages/Sesiones'
import Inscripciones from './pages/Inscripciones'
import Asistencias from './pages/Asistencias'
import Entregas from './pages/Entregas'
import PrivateRoute from './components/Auth/PrivateRoute'
import HasRole from './components/Auth/HasRole'
import Unauthorized from './components/Auth/Unauthorized'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/cambiar-password" element={<PrivateRoute><CambiarPassword /></PrivateRoute>} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Home />} />
          <Route path="perfil" element={<Perfil />} />
          <Route path="escuelas" element={<HasRole roles={['Admin']}><Escuelas /></HasRole>} />
          <Route path="alumnos" element={<HasRole roles={['Admin', 'Mentor']}><Alumnos /></HasRole>} />
          <Route path="mentores" element={<HasRole roles={['Admin']}><Mentores /></HasRole>} />
          <Route path="cursos" element={<Cursos />} />
          <Route path="cursos/:cursoId/actividades" element={<CursoActividades />} />
          <Route path="sesiones" element={<Sesiones />} />
          <Route path="inscripciones" element={<HasRole roles={['Admin']}><Inscripciones /></HasRole>} />
          <Route path="asistencias" element={<HasRole roles={['Admin', 'Mentor']}><Asistencias /></HasRole>} />
          <Route path="entregas" element={<Entregas />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
