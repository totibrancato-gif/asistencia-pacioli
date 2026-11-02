# Asistencia · Instituto Luca Pacioli (demo)

Prototipo de un sistema de asistencia, para mostrar antes de construir la versión real. No tiene servidor ni base de datos: los datos de ejemplo están en el código y los cambios quedan guardados en cada dispositivo. Todos los nombres son ficticios y las contraseñas son de prueba.

Usuarios de prueba: `admin` / `admin123`, `profe1` / `1234`, `profe2` / `1234`, `alumno1` / `1234`.

## Probarla en tu PC

Hace falta [Node.js](https://nodejs.org) en versión LTS.

```bash
npm install
```

```bash
npm run dev
```

Después abrí `http://localhost:5173`.

## Publicar la web

La web se publica sola en GitHub Pages cada vez que se sube un cambio a la rama `main` (`.github/workflows/web.yml`). Solo hay que elegir **GitHub Actions** una vez, en **Settings > Pages > Source**.

## Generar los instaladores

En GitHub: pestaña **Actions** > **Instaladores** > **Run workflow**. Al terminar, los instaladores de Windows y Mac se descargan desde la sección **Artifacts** de esa ejecución. Quedan disponibles 90 días.

El de Windows también se puede generar en una PC con Windows:

```bash
npm run instalador:win
```

Queda en la carpeta `release`. Los instaladores no están firmados, así que Windows y Mac muestran un aviso de seguridad al abrirlos.

## Limitaciones de la demo

- Los datos no se comparten entre dispositivos: lo que guarda un profesor en su PC no lo ve un alumno en su casa.
- Los permisos por rol solo ordenan las pantallas. La seguridad real va en el servidor de la versión final.

## Pasar a una base de datos real

Las pantallas solo hablan con la interfaz de `src/data/repository.ts`. Para conectar un servidor hay que escribir otra implementación de esa interfaz y cambiar una línea en `src/data/index.ts`. Las reglas de asistencia están en `src/domain/`, separadas de la interfaz.

La regla de la llegada tarde se cambia en `VALOR_FALTA_TARDE`, en `src/domain/asistencia.ts`.
