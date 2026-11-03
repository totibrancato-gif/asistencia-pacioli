import { BookOpen, ClipboardCheck, ClipboardList, History, LogOut, Users, Wallet, type LucideIcon } from 'lucide-react'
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
    { a: '/admin/cuotas', texto: 'Cuotas', icono: Wallet },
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
      <header className="bg-panel">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <img src={isotipoVerde} alt="" width={240} height={157} className="h-10 w-auto shrink-0" />
            <p className="min-w-0 font-titulo leading-tight font-extrabold text-verde">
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
      </header>

      <div className="campo-verde flex flex-1 flex-col px-2 pt-2 pb-6 sm:px-6 sm:pb-10">
        {destinos.length > 0 && (
          <nav aria-label="Principal" className="mx-auto flex w-full max-w-6xl gap-1 py-1 sm:gap-2">
            {destinos.map(({ a, texto, icono: Icono }) => (
              <NavLink key={a} to={a} className="nav-enlace">
                <Icono aria-hidden className="hidden size-4 shrink-0 sm:block" />
                {texto}
              </NavLink>
            ))}
          </nav>
        )}

        <main ref={principal} tabIndex={-1} className="panel-pagina mx-auto mt-3 w-full max-w-6xl flex-1 outline-none sm:mt-4">
          <Outlet />
        </main>
      </div>

      <footer className="banda-naranja">
        <div className="mx-auto max-w-6xl px-4 py-1.5 sm:px-6">
          <DemoBar />
        </div>
      </footer>
    </div>
  )
}
