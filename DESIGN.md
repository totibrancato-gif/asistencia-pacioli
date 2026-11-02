# Design

Sistema visual de la demo de asistencia del Instituto Luca Pacioli. Los tokens viven en `src/index.css` (`@theme`). Interfaz de trabajo: familiar y sin adornos. El único momento con personalidad de marca es el login.

## Logo

Archivos en `src/assets`, importados con `import` de ES. El original es `logo-verde.png`. `logo-blanco.png` e `isotipo-*.png` son piezas derivadas de él, aprobadas por el dueño del proyecto; fuera de esas, nunca redibujar, recortar, deformar ni cambiar el color. Siempre con `width` y `height` reales y `h-auto`.

| Lugar | Pieza | Tamaño | Motivo |
| --- | --- | --- | --- |
| Login, 1024 px o más | `logo-blanco.png` sobre campo `marca` | 84 % del panel, hasta 36rem | Es lo primero que ven los directivos. El campo no lleva ningún otro texto. |
| Login, menos de 1024 px | `logo-verde.png` sobre blanco, centrado | 240 px en celular, 288 px desde 640 px | Versión oficial; deja el formulario arriba. |
| Cabecera interna | `isotipo-verde.png` + "Instituto Luca Pacioli" en texto `font-extrabold` | 32 px de alto | A este tamaño el lema sería ilegible. |
| Favicon | `public/favicon.png` | isotipo sin deformar en lienzo cuadrado transparente | |

El logo completo no baja de 240 px de ancho. Por debajo se usa el isotipo con el nombre en texto. `isotipo-blanco.png` queda disponible para fondos verdes.

## Color

Contraste medido con la fórmula WCAG.

| Token | Valor | Uso | Contraste |
| --- | --- | --- | --- |
| `marca` | `#019a34` | Solo logo, campo del login, franja de cabecera, `theme-color` | 3,70 sobre blanco. Nunca texto normal |
| `verde` | `#017a29` | Botón primario, enlaces, foco, cursor de texto | Blanco encima 5,50; sobre `fondo` 5,15; sobre `verde-tenue` 4,84 |
| `verde-hover` | `#015f20` | Hover del primario | Blanco encima 7,90 |
| `verde-profundo` | `#014d1a` | Presionado, texto sobre `verde-tenue` | Blanco encima 10,11; sobre `verde-tenue` 8,89 |
| `verde-tenue` | `#e6f4e9` | Hover de filas, elegido, avisos | |
| `tinta` | `#16211a` | Texto principal | Sobre blanco 16,58; sobre `fondo` 15,54; sobre `verde-tenue` 14,59 |
| `tinta-suave` | `#4d5c53` | Texto secundario | Sobre blanco 7,07; sobre `fondo` 6,62; sobre `verde-tenue` 6,22 |
| `fondo` / `panel` | `#f6f8f6` / `#ffffff` | Página / cabecera, login y diálogos | |
| `linea` | `#dbe3dd` | Separadores, no transmite información | |
| `borde-campo` | `#7a897f` | Borde de campos y botón secundario | Sobre blanco 3,68; sobre `fondo` 3,44 |
| `peligro` / `-hover` / `-fondo` | `#b3261e` / `#8f1d17` / `#fdecea` | Errores, acción destructiva | Blanco encima 6,54 y 8,91; sobre su fondo 5,72 |

Sobre `marca` no va texto de interfaz. Si alguna vez hiciera falta, usar `#04180b` (4,97); el blanco da 3,70 y el gris no pasa.

## Estados de asistencia

Tokens para las etapas 3 y 4. Clases listas: `.estado` más `.estado-presente`, `.estado-ausente` o `.estado-tarde`. Siempre ícono de lucide y palabra: el color nunca es la única señal.

| Estado | Color | Fondo | Ícono | Texto sobre fondo | Blanco sobre color |
| --- | --- | --- | --- | --- | --- |
| Presente | `presente` `#017a29` | `presente-fondo` `#e6f4e9` | `Check` | 4,84 | 5,50 |
| Ausente | `ausente` `#b3261e` | `ausente-fondo` `#fdecea` | `X` | 5,72 | 6,54 |
| Tarde | `tarde` `#8a5300` | `tarde-fondo` `#fdf1d8` | `Clock` | 5,65 | 6,33 |

"Sin dato" (alumno sin registro en una lista) usa `.estado-sin-dato`: ícono `Minus`, palabra y borde punteado, en `tinta-suave`. Usar siempre `EtiquetaEstado` y `Totales` de `components/EstadoAsistencia.tsx`.

Al pasar lista (`.opciones-estado` y `.opcion-estado` con `.opcion-presente`, `-ausente` o `-tarde`), cada alumno es un grupo de radio nativo: el estado elegido va relleno (color de fondo y texto blanco) y los no elegidos con borde `borde-campo`. Cada opción mide 48 px de alto, con ícono y palabra completa también en 375 px.

## Tipografía

Figtree Variable autohospedada; cifras tabulares en toda la app.

- `.titulo`: 26 px, 700. Un `h1` por pantalla.
- `.subtitulo`: 18 px, 600. Secciones.
- Cuerpo 16 px. Secundario 14 px en `tinta-suave`.
- Nombre del instituto en cabecera: 800, por afinidad con el logo.

## Componentes

- Botones: `.btn` con `.btn-primario`, `.btn-secundario` o `.btn-peligro`; `.btn-texto` para acciones discretas. Mínimo 44 px, radio 8 px.
- En filas de tabla: `.btn-fila` (más angosto, mismos 44 px). Eliminar usa `.btn-borde-peligro`; el relleno `.btn-peligro` queda para confirmar en el diálogo.
- Navegación: `NAVEGACION` en `AppLayout.tsx`, por rol; sin destinos no se muestra. El destino actual lleva `aria-current` y subrayado de 3 px, no solo color.
- Formularios: página propia dentro de `.formulario-pagina`, con `.etiqueta`, `.campo`, `.pista`, `.casilla` y `.opcion`. Validación con `noValidate` y los ayudantes de `components/Formulario.tsx`: `ErrorCampo`, `propsError` y `mostrarErrores`, que lleva el foco al primer error. Sin modales para crear o editar.
- Datos: `TablaApilable`, `Fila` y `Celda` para columnas; debajo de 768 px cada fila se apila con rótulos, sin scroll horizontal. `.lista` con `.lista-fila` para filas simples. Van directo sobre la página, separados por líneas, sin tarjetas.
- Encabezado de pantalla: `.encabezado-pagina` con el `h1` y la acción principal.
- Feedback: en `Estados.tsx`, `Cargando`, `MensajeError`, `Aviso` (confirmación verde), `Vacio` (mensaje útil y acción), `NoEncontrado` (mensaje y enlace de vuelta) y `EnlaceVolver`. Para confirmar después de navegar: `navigate(ruta, { state: { aviso } })` y `useAvisoDeRuta()`. `ConfirmDialog` solo para acciones destructivas.
- `Nota` (`Estados.tsx`): información de contexto que no es una confirmación, como "Estás corrigiéndola".
- `.barra-accion`: resumen y acción principal de una lista larga. Es `sticky` dentro del flujo: al final de la página queda antes del pie, sin tapar filas ni a `DemoBar`. La confirmación de guardado va adentro para que se vea sin hacer scroll.
- `.fila-materia` dentro de `.lista`: una materia con su dato principal (`.dato-faltas`, 22 px y 700, en `tinta`: sin colores de alarma), totales y acción. En celular apila totales y acción; desde 1024 px va en una línea con columnas fijas. Sin clases se usa `.lista-fila` con "Sin clases registradas".
- `ExportarCsv`: fila con la cantidad de listas y "Exportar a Excel (CSV)" en `.btn-secundario`. Sin materia elegida muestra una indicación en lugar del botón; sin listas, solo la cantidad. La confirmación con el nombre del archivo es un `Aviso` que se va a los 8 segundos. Se monta con `key` por materia.
- `SelectorMateria`: selección de materia de todas las pantallas; `AvisoMateriaAjena` si la URL pide una que no es del profesor.
- Cambios sin guardar: una pantalla los informa con `avisarCambios` y toda salida pasa por `intentar` de `useCambiosSinGuardar`, que confirma con `ConfirmDialog`. La barra de navegación y "Cerrar sesión" ya lo usan.
- Siempre visibles: `DemoBar` con "Versión de demostración" y "Reiniciar demo".

## Reglas

- Sin etiquetas sobre títulos, tarjetas iguales como estructura, bordes laterales de color, texto degradado ni recursos externos.
- Movimiento: solo la entrada del logo en el login, anulada con `prefers-reduced-motion`.
- Contenedor interno de hasta 1024 px (`max-w-5xl`). Probar en 375, 768 y 1440 px, sin scroll horizontal de página.
