# Design

Sistema visual de la demo de asistencia del Instituto Luca Pacioli, alineado con el sitio oficial (lucapacioli.edu.uy) para que se reconozca como el mismo instituto. Los tokens viven en `src/index.css` (`@theme`). Sigue siendo una herramienta de trabajo: la marca está en el marco (campo verde, panel blanco, banda naranja, títulos) y los datos van limpios adentro del panel.

## Lenguaje tomado del sitio

- Verde `#178545` en bloques grandes con texto blanco y naranja `#FF8F49` en botones y bandas.
- Paneles blancos con esquinas de 30 px sobre campo de color. Botones casi rectos (el sitio usa 3 a 4 px; acá 6 px), que contrastan con esos paneles.
- Encabezado blanco con el logo verde.
- Títulos en Poppins 800, y subtítulos y navegación en League Spartan 600.
- No se toman fotos, textos de venta, ni el botón de WhatsApp. El naranja nunca lleva texto blanco, aunque el sitio lo haga (2,26:1).

## Logo

Archivos en `src/assets`, importados con `import` de ES. El original es `logo-verde.png`. `logo-blanco.png` e `isotipo-*.png` son piezas derivadas de él, aprobadas por el dueño del proyecto; fuera de esas, nunca redibujar, recortar, deformar ni cambiar el color. Siempre con `width` y `height` reales y `h-auto`. El verde propio del logo es `#019a34` y no se usa como color de interfaz.

| Lugar | Pieza | Tamaño | Motivo |
| --- | --- | --- | --- |
| Login | `logo-blanco.png` sobre el campo `verde` | 240 px en celular, 288 px desde 640 px, hasta 32rem desde 1024 px | Es lo primero que ven los directivos. El campo no lleva ningún otro texto. |
| Cabecera interna | `isotipo-verde.png` + "Instituto Luca Pacioli" en Poppins 800 `verde` | 40 px de alto | A este tamaño el lema sería ilegible. |
| Favicon | `public/favicon.png` | isotipo sin deformar en lienzo cuadrado transparente | |

El logo completo no baja de 240 px de ancho. Por debajo se usa el isotipo con el nombre en texto. `logo-verde.png` e `isotipo-blanco.png` quedan disponibles.

## Color

Contraste medido con la fórmula WCAG.

| Token | Valor | Uso | Contraste |
| --- | --- | --- | --- |
| `verde` | `#178545` | Verde del sitio: campo, bloques, `.titulo`, nombre del instituto, `theme-color` | Blanco encima 4,69; sobre blanco 4,69. Sobre `fondo` 4,35 y `verde-tenue` 4,12: ahí no va texto, usar `verde-texto` |
| `verde-texto` | `#136f3a` | Enlaces, foco, casillas, cursor de texto, destino actual | Sobre blanco 6,25; `fondo` 5,76; `verde-tenue` 5,48 |
| `verde-hover` | `#0f5f31` | Hover de la navegación sobre el campo | Blanco encima 7,77 |
| `verde-profundo` | `#0b4d27` | Texto de avisos | Sobre `verde-tenue` 8,75 |
| `verde-tenue` | `#e7f3ec` | Hover de filas, elegido, avisos | |
| `naranja` / `-hover` / `-activo` | `#ff8f49` / `#f77f33` / `#ea7026` | Botón principal y `.banda-naranja` | `sobre-naranja` encima 7,74 / 6,71 / 5,71. Blanco encima 2,26: prohibido |
| `sobre-naranja` | `#2a1400` | Único texto sobre naranja | |
| `tinta` | `#333333` | Texto principal, el del sitio | Sobre blanco 12,63; `fondo` 11,66; `verde-tenue` 11,09 |
| `tinta-suave` | `#5f5f5f` | Texto secundario. El `#7A7A7A` del sitio da 4,29 y no alcanza | Sobre blanco 6,39; `fondo` 5,89; `verde-tenue` 5,60 |
| `fondo` / `panel` | `#f5f6f5` / `#ffffff` | Página debajo del campo / cabecera, paneles y diálogos | |
| `linea` | `#e2e5e3` | Separadores, no transmite información | |
| `borde-campo` | `#7a7a7a` | Borde de campos y botón secundario | Sobre blanco 4,29; sobre `fondo` 3,96 |
| `peligro` / `-hover` / `-fondo` | `#b3261e` / `#8f1d17` / `#fdecea` | Errores, acción destructiva | Blanco encima 6,54 y 8,91; sobre su fondo 5,72 |

Jerarquía de acciones: naranja para la principal de la pantalla, borde gris para las secundarias, rojo solo para destruir. El verde no es color de botón.

## Estados de asistencia

Clases listas: `.estado` más `.estado-presente`, `.estado-ausente` o `.estado-tarde`. Siempre ícono de lucide y palabra: el color nunca es la única señal.

| Estado | Color | Fondo | Ícono | Texto sobre fondo | Blanco sobre color |
| --- | --- | --- | --- | --- | --- |
| Presente | `presente` `#136f3a` | `presente-fondo` `#e7f3ec` | `Check` | 5,48 | 6,25 |
| Ausente | `ausente` `#b3261e` | `ausente-fondo` `#fdecea` | `X` | 5,72 | 6,54 |
| Tarde | `tarde` `#765a00` | `tarde-fondo` `#fbf3c4` | `Clock` | 5,79 | 6,50 |

"Sin dato" (alumno sin registro en una lista) usa `.estado-sin-dato`: ícono `Minus`, palabra y borde punteado, en `tinta-suave`. Usar siempre `EtiquetaEstado` y `Totales` de `components/EstadoAsistencia.tsx`.

Tarde se corrió hacia el amarillo para separarse del naranja de marca: elegido es oscuro con texto blanco, y el botón naranja es claro con texto oscuro. El naranja nunca significa un estado.

Al pasar lista (`.opciones-estado` y `.opcion-estado` con `.opcion-presente`, `-ausente` o `-tarde`), cada alumno es un grupo de radio nativo: el estado elegido va relleno (color de fondo y texto blanco) y los no elegidos con borde `borde-campo`. Cada opción mide 48 px de alto, con ícono y palabra completa también en 375 px.

## Tipografía

Todas autohospedadas con Fontsource, solo subconjunto latino y solo estos pesos.

- Poppins 800 (`--font-titulo`), `.titulo`: 28 px, 36 px desde 768 px, en `verde`. Un `h1` por pantalla. Poppins 800 también para el nombre del instituto.
- Poppins 600: botones, 15 px (14 px en filas).
- League Spartan 600 (`--font-rotulo`): `.subtitulo` (24 px), navegación (17 px), `.grupo-casillas` (18 px). Solo rótulos cortos, nunca párrafos.
- Figtree Variable (`--font-sans`): cuerpo 16 px, secundario 14 px en `tinta-suave`, tablas y cifras. Se queda porque es la única con cifras tabulares reales: medido a 40 px, con `tabular-nums` Figtree da todos los dígitos en 24,92 px, mientras que en Poppins siguen entre 14,48 y 27,64 y en League Spartan entre 12,76 y 23,54. Por eso ninguna cifra de datos va en Poppins ni en League Spartan.

## Marco

- `.campo-verde`: campo `verde` de 13rem de alto detrás de la navegación y del comienzo del panel. No sigue hacia abajo para que las páginas largas queden tranquilas.
- `.panel-pagina`: el `main`, blanco, con radio de 30 px (24 px en celular). Define `--pad-panel`, que usa `.barra-accion` para llegar de borde a borde.
- Navegación sobre el campo: texto blanco; el destino actual es una píldora blanca con `aria-current`, que da 4,69 contra el campo. El subrayado naranja no sirve acá: sobre verde da 2,07.
- `.banda-naranja`: pie con `DemoBar` en todas las pantallas.
- `.bloque-verde`: encabezado de cada curso en `/admin/cursos`, para ubicarse en una página de 13 cursos.
- Login: campo verde a pantalla completa, logo blanco, panel blanco con el formulario y banda naranja al pie.

## Componentes

- Botones: `.btn` con `.btn-primario`, `.btn-secundario` o `.btn-peligro`; `.btn-texto` para acciones discretas. Mínimo 44 px, radio 6 px. `.btn-primario` es naranja con `sobre-naranja`.
- En filas de tabla: `.btn-fila` (más angosto, mismos 44 px). Eliminar usa `.btn-borde-peligro`; el relleno `.btn-peligro` queda para confirmar en el diálogo.
- Navegación: `NAVEGACION` en `AppLayout.tsx`, por rol; sin destinos no se muestra. El destino actual lleva `aria-current` y píldora blanca, no solo color.
- Formularios: página propia dentro de `.formulario-pagina`, con `.etiqueta`, `.campo`, `.pista`, `.casilla` y `.opcion`; `.grupo-casillas` titula cada curso en las casillas de materias. Validación con `noValidate` y los ayudantes de `components/Formulario.tsx`: `ErrorCampo`, `propsError` y `mostrarErrores`, que lleva el foco al primer error. Sin modales para crear o editar.
- Datos: `TablaApilable`, `Fila` y `Celda` para columnas; debajo de 768 px cada fila se apila con rótulos, sin scroll horizontal. `.lista` con `.lista-fila` para filas simples. Van directo sobre el panel, separados por líneas, sin tarjetas.
- Encabezado de pantalla: `.encabezado-pagina` con el `h1` y la acción principal.
- Feedback: en `Estados.tsx`, `Cargando`, `MensajeError`, `Aviso` (confirmación verde), `Vacio` (mensaje útil y acción), `NoEncontrado` (mensaje y enlace de vuelta) y `EnlaceVolver`. Para confirmar después de navegar: `navigate(ruta, { state: { aviso } })` y `useAvisoDeRuta()`. `ConfirmDialog` solo para acciones destructivas.
- `Nota` (`Estados.tsx`): información de contexto que no es una confirmación, como "Estás corrigiéndola".
- `.barra-accion`: resumen y acción principal de una lista larga. Es `sticky` dentro del flujo: al final de la página queda antes del pie, sin tapar filas ni a `DemoBar`. La confirmación de guardado va adentro para que se vea sin hacer scroll.
- `.fila-materia` dentro de `.lista`: una materia con su dato principal (`.dato-faltas`, 22 px y 700, en `tinta`: sin colores de alarma), totales y acción. En celular apila totales y acción; desde 1024 px va en una línea con columnas fijas. Sin clases se usa `.lista-fila` con "Sin clases registradas".
- `ExportarCsv`: fila con la cantidad de listas y "Exportar a Excel (CSV)" en `.btn-secundario`. Sin materia elegida muestra una indicación en lugar del botón; sin listas, solo la cantidad. La confirmación con el nombre del archivo es un `Aviso` que se va a los 8 segundos. Se monta con `key` por materia.
- `SelectorMateria`: selección de materia de todas las pantallas; `AvisoMateriaAjena` si la URL pide una que no es del profesor.
- Cambios sin guardar: una pantalla los informa con `avisarCambios` y toda salida pasa por `intentar` de `useCambiosSinGuardar`, que confirma con `ConfirmDialog`. La barra de navegación y "Cerrar sesión" ya lo usan.
- Siempre visibles: `DemoBar` con "Versión de demostración" y "Reiniciar demo", en `.banda-naranja`.

## Reglas

- Sin etiquetas sobre títulos, tarjetas iguales como estructura, bordes laterales de color, texto degradado ni recursos externos.
- Movimiento: solo la entrada del logo en el login, anulada con `prefers-reduced-motion`.
- Contenedor interno de hasta 1152 px (`max-w-6xl`). Probar en 375, 768 y 1440 px, sin scroll horizontal de página.

## Cuotas

En `/admin/cuotas` cada alumno lleva `.opciones-estado .opciones-cuota` (Pagó y Debe), y el cambio se guarda solo. El alumno ve una etiqueta `.estado`: Al día o Debe, con los meses adeudados. No se muestran montos.

En enero y febrero no hay cuota: la pantalla abre en diciembre del año anterior.

## Faltas por alumno

`/admin/asistencia` tiene dos vistas, "Por clase" y "Por alumno" (`VistasAsistencia`, clase `.vistas`). Quien supera `LIMITE_FALTAS` (`src/domain/asistencia.ts`) lleva `EtiquetaMuchasFaltas`: `.estado-ausente` con ícono `TriangleAlert` y las palabras "Muchas faltas". El porcentaje sigue en `tinta`. `AvisoFaltas` resume cuántos son. Solo lo ve administración.
