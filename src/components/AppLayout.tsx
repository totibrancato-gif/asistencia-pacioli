import { BookOpen, ClipboardCheck, ClipboardList, History, LogOut, Users, type LucideIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import isotipoVerde from '../assets/isotipo-verde.png'
import { useAuth } from '../auth/AuthContext'
import type { Rol } from '../data/types'
import { NOMBRE_ROL } from '../domain/textos'
import { CambiosSinGuardarProvider, useCambiosSinGuardar } from './CambiosSinGuardar'
import { DemoBar } from './DemoBar'

// Destinos de cada rol. Sin destinos no se muestra la barra.
const NAVEGACION: Record<Rol, { a: string; texto: string; icono: LucideIcon }[]> = {
  admin: [
    { a: '/admin/usuarios', texto: 'Usuarios', icono: Users },
    { a: '/admin/cursos', texto: 'Cursos y materias', icono: BookOpen },
    { a: '/admin/asistencia', texto: 'Asistencia', icono: ClipboardList },
  ],
  profesor: [
    { a: '/profesor/pasar-lista', texto: 'Pasar lista', icono: ClipboardCheck },
    { a: '/profesor/historial', texto: 'Historial', icono: History },
  ],
  alumno: [],
}

export function AppLayout() {
  return (
    <CambiosSinGuardarProvider>
      <Marco />
    </CambiosSinGuardarProvider>
  )
}

function Marco() {
  const { usuario, salir } = useAuth()
  const { intentar } = useCambiosSinGuardar()
  const { pathname } = useLocation()
  const principal = useRef<HTMLElement>(null)

  // Al cambiar de pantalla se arranca desde arriba, también con teclado y lector de pantalla.
  useEffect(() => {
    window.scrollTo(0, 0)
    principal.current?.focus({ preventScroll: true })
  }, [pathname])

  if (!usuario) return null
  const destinos = NAVEGACION[usuario.rol]

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-t-4 border-b border-t-marca border-b-linea bg-panel">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <img src={isotipoVerde} alt="" width={240} height={157} className="h-8 w-auto shrink-0" />
            <p className="min-w-0 leading-tight font-extrabold">
              <span className="block sm:inline">Instituto</span> Luca Pacioli
            </p>
          </div>
          <p className="order-last w-full text-sm text-tinta-suave sm:order-none sm:w-auto">
            {usuario.nombre} · {NOMBRE_ROL[usuario.rol]}
          </p>
          <button type="button" className="btn btn-secundario shrink-0 px-3 sm:px-4" onClick={() => intentar(salir)}>
            <LogOut aria-hidden className="hidden size-4 sm:block" />
            Cerrar sesión
          </button>
        </div>

        {destinos.length > 0 && (
          <nav aria-label="Principal" className="mx-auto flex max-w-5xl gap-1 px-2 sm:gap-2 sm:px-4">
            {destinos.map(({ a, texto, icono: Icono }) => (
              <NavLink key={a} to={a} className="nav-enlace">
                <Icono aria-hidden className="hidden size-4 shrink-0 sm:block" />
                {texto}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main ref={principal} tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 outline-none sm:px-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-linea">
        <div className="mx-auto max-w-5xl px-4 py-2 sm:px-6">
          <DemoBar />
        </div>
      </footer>
    </div>
  )
}
