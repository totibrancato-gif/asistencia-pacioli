import { Check, CircleAlert, CircleCheck, LogIn } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import logoBlanco from '../assets/logo-blanco.png'
import logoVerde from '../assets/logo-verde.png'
import { INICIO_POR_ROL, useAuth } from '../auth/AuthContext'
import { DemoBar } from '../components/DemoBar'
import { USUARIOS_DE_PRUEBA } from '../data/seed'

const ALT_LOGO = 'Instituto Luca Pacioli. Experiencia y Calidad Educativa'

export function Login() {
  const { usuario, cargando, aviso, ingresar } = useAuth()
  const [nombre, setNombre] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  if (cargando) return null
  if (usuario) return <Navigate to={INICIO_POR_ROL[usuario.rol]} replace />

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setEnviando(true)
    setError(null)
    const ok = await ingresar(nombre, contrasena)
    if (!ok) {
      setEnviando(false)
      setError('Usuario o contraseña incorrectos. Si los cambiaste en la demo, podés reiniciarla más abajo.')
    }
  }

  return (
    <div className="grid min-h-dvh bg-panel lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="hidden items-center justify-center bg-marca p-12 lg:flex">
        <img src={logoBlanco} alt={ALT_LOGO} width={900} height={559} className="logo-entrada h-auto w-[min(84%,36rem)]" />
      </div>

      <div className="flex min-w-0 flex-col px-4 pt-6 pb-6 sm:px-8 sm:pt-10 sm:pb-10 lg:px-12 lg:pb-0">
        <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center">
          <img
            src={logoVerde}
            alt={ALT_LOGO}
            width={900}
            height={559}
            className="logo-entrada mx-auto mb-8 h-auto w-60 sm:mb-10 sm:w-72 lg:hidden"
          />

          <h1 className="titulo sm:text-3xl">Sistema de asistencia</h1>
          <p className="mt-1 text-tinta-suave">Ingresá con tu usuario o elegí uno de prueba más abajo.</p>

          {aviso && (
            <p role="status" className="mt-4 flex items-center gap-2 rounded-lg bg-verde-tenue px-4 py-3 text-verde-profundo">
              <CircleCheck aria-hidden className="size-5 shrink-0" />
              {aviso}
            </p>
          )}

          <form onSubmit={enviar} className="mt-6 space-y-4">
            <div>
              <label htmlFor="usuario" className="etiqueta">
                Usuario
              </label>
              <input
                id="usuario"
                className="campo"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
              />
            </div>
            <div>
              <label htmlFor="contrasena" className="etiqueta">
                Contraseña
              </label>
              <input
                id="contrasena"
                type="password"
                className="campo"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <p role="alert" className="flex gap-2 text-peligro">
                <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-primario w-full" disabled={enviando}>
              <LogIn aria-hidden className="size-4" />
              {enviando ? 'Ingresando…' : 'Ingresar'}
            </button>
          </form>

          <section className="mt-10">
            <h2 className="subtitulo">Usuarios de prueba</h2>
            <p className="mt-1 text-tinta-suave">Elegí uno para completar los datos.</p>
            <div aria-hidden className="columnas-prueba mt-3 pb-1.5 text-sm font-semibold text-tinta-suave">
              <span>Perfil</span>
              <span>Usuario</span>
              <span>Contraseña</span>
            </div>
            <ul className="lista">
              {USUARIOS_DE_PRUEBA.map((prueba) => {
                const elegido = nombre === prueba.usuario && contrasena === prueba.contrasena
                return (
                  <li key={prueba.usuario}>
                    <button
                      type="button"
                      className="fila-prueba columnas-prueba"
                      aria-pressed={elegido}
                      aria-label={`Completar con ${prueba.rol}, ${prueba.detalle}: usuario ${prueba.usuario}, contraseña ${prueba.contrasena}`}
                      onClick={() => {
                        setNombre(prueba.usuario)
                        setContrasena(prueba.contrasena)
                        setError(null)
                      }}
                    >
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 font-semibold">
                          {prueba.rol}
                          {elegido && <Check aria-hidden className="size-4 shrink-0 text-verde" />}
                        </span>
                        <span className="block text-sm leading-snug text-tinta-suave">{prueba.detalle}</span>
                      </span>
                      <span className="font-medium">{prueba.usuario}</span>
                      <span className="font-medium">{prueba.contrasena}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        </main>

        <footer className="mx-auto mt-8 w-full max-w-lg lg:sticky lg:bottom-0 lg:border-t lg:border-linea lg:bg-panel lg:py-2">
          <DemoBar
            onReiniciada={() => {
              setError(null)
              setNombre('')
              setContrasena('')
              window.scrollTo(0, 0)
            }}
          />
        </footer>
      </div>
    </div>
  )
}
