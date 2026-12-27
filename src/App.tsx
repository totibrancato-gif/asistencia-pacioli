import { createHashRouter, createRoutesFromElements, Navigate, Route, RouterProvider } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { RequireRol } from './auth/RequireRol'
import { AppLayout } from './components/AppLayout'
import { Asistencia } from './pages/admin/Asistencia'
import { AsistenciaDetalle } from './pages/admin/AsistenciaDetalle'
import { AsistenciaAlumno } from './pages/admin/AsistenciaAlumno'
import { AsistenciaAlumnos } from './pages/admin/AsistenciaAlumnos'
import { Cuotas } from './pages/admin/Cuotas'
import { CursoFormulario } from './pages/admin/CursoFormulario'
import { Cursos } from './pages/admin/Cursos'
import { MateriaFormulario } from './pages/admin/MateriaFormulario'
import { UsuarioFormulario } from './pages/admin/UsuarioFormulario'
import { Usuarios } from './pages/admin/Usuarios'
import { AlumnoInicio } from './pages/alumno/AlumnoInicio'
import { AlumnoMateria } from './pages/alumno/AlumnoMateria'
import { Login } from './pages/Login'
import { Historial } from './pages/profesor/Historial'
import { PasarLista } from './pages/profesor/PasarLista'

// Router con datos: hace falta para frenar también el botón Atrás si hay cambios sin guardar.
const router = createHashRouter(
  createRoutesFromElements(
    <>
      <Route path="/login" element={<Login />} />
      <Route element={<RequireRol rol="admin" />}>
        <Route element={<AppLayout />}>
          <Route path="/admin" element={<Navigate to="/admin/usuarios" replace />} />
          <Route path="/admin/usuarios" element={<Usuarios />} />
          <Route path="/admin/usuarios/nuevo" element={<UsuarioFormulario />} />
          <Route path="/admin/usuarios/:id" element={<UsuarioFormulario />} />
          <Route path="/admin/cursos" element={<Cursos />} />
          <Route path="/admin/cursos/nuevo" element={<CursoFormulario />} />
          <Route path="/admin/cursos/:id" element={<CursoFormulario />} />
          <Route path="/admin/cursos/:cursoId/materias/nueva" element={<MateriaFormulario />} />
          <Route path="/admin/cursos/materias/:id" element={<MateriaFormulario />} />
          <Route path="/admin/asistencia" element={<Asistencia />} />
          <Route path="/admin/asistencia/alumnos" element={<AsistenciaAlumnos />} />
          <Route path="/admin/asistencia/alumnos/:id" element={<AsistenciaAlumno />} />
          <Route path="/admin/cuotas" element={<Cuotas />} />
          <Route path="/admin/asistencia/:materiaId/:fecha" element={<AsistenciaDetalle />} />
        </Route>
      </Route>
      <Route element={<RequireRol rol="profesor" />}>
        <Route element={<AppLayout />}>
          <Route path="/profesor" element={<Navigate to="/profesor/pasar-lista" replace />} />
          <Route path="/profesor/pasar-lista" element={<PasarLista />} />
          <Route path="/profesor/historial" element={<Historial />} />
        </Route>
      </Route>
      <Route element={<RequireRol rol="alumno" />}>
        <Route element={<AppLayout />}>
          <Route path="/alumno" element={<AlumnoInicio />} />
          <Route path="/alumno/materias/:materiaId" element={<AlumnoMateria />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </>,
  ),
)

export function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
