const { app, BrowserWindow, Menu, dialog, session, shell } = require('electron')
const fs = require('fs')
const path = require('path')

const PAGINA = path.join(__dirname, '..', 'dist', 'index.html')

function crearVentana() {
  const ventana = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 360,
    minHeight: 500,
    title: 'Asistencia · Instituto Luca Pacioli',
    backgroundColor: '#ffffff',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  ventana.loadFile(PAGINA)

  // La app no navega fuera de sus pantallas. Un enlace externo se abre en el navegador.
  ventana.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url)
    return { action: 'deny' }
  })
  ventana.webContents.on('will-navigate', (evento, url) => {
    if (!url.startsWith('file://')) evento.preventDefault()
  })

  // Electron no muestra el aviso del navegador al cerrar con cambios sin guardar: sin esto, la ventana no se cierra.
  ventana.webContents.on('will-prevent-unload', (evento) => {
    const eleccion = dialog.showMessageBoxSync(ventana, {
      type: 'question',
      buttons: ['Salir sin guardar', 'Seguir acá'],
      defaultId: 1,
      cancelId: 1,
      title: 'Cambios sin guardar',
      message: '¿Salir sin guardar la lista?',
      detail: 'Marcaste alumnos y todavía no guardaste. Si salís, esas marcas se pierden.',
    })
    if (eleccion === 0) evento.preventDefault()
  })
}

function rutaLibre(nombre) {
  const { name, ext } = path.parse(nombre)
  let ruta = path.join(app.getPath('downloads'), nombre)
  for (let i = 1; fs.existsSync(ruta); i++) ruta = path.join(app.getPath('downloads'), `${name} (${i})${ext}`)
  return ruta
}

// Sin el diálogo "Guardar como": así el aviso "Archivo exportado" de la pantalla siempre es cierto.
function configurarDescargas() {
  session.defaultSession.on('will-download', (_evento, descarga) => {
    const ruta = rutaLibre(descarga.getFilename())
    descarga.setSavePath(ruta)
    descarga.once('done', (_fin, estado) => {
      if (estado === 'completed') shell.showItemInFolder(ruta)
    })
  })
}

// Mac necesita el menú para copiar y pegar con el teclado; en Windows no hace falta.
function crearMenu() {
  if (process.platform !== 'darwin') {
    Menu.setApplicationMenu(null)
    return
  }
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]))
}

app.whenReady().then(() => {
  crearMenu()
  configurarDescargas()
  crearVentana()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) crearVentana()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
