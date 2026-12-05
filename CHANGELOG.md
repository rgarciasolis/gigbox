# Changelog

## Perfil a un toque en móvil y Activity en el menú (2026-12-05)

- Cabecera móvil: lupa, avatar (abre el perfil) y menú. El punto lima de novedades pasa al icono del menú.
- La campana de Activity se mueve al pie del menú, abajo a la izquierda, con su contador: "18 new" en lima si hay novedades y "Activity" si no. Settings sigue a la derecha.
- Escritorio no cambia.

## Flecha en los enlaces de vuelta (2026-12-05)

- Los enlaces de vuelta del panel oscuro usan la flecha lima de las cabeceras, apuntando a la izquierda.
- Following, Followers, Settings y Subscription tienen el mismo enlace de vuelta.
- La barra Back / sección de la zona clara usa la misma flecha, en el color del texto (el lima no se ve sobre fondo claro).

## Activity unificada (2026-12-05)

- `/perfil/actividad` usa las mismas filas que el bloque Activity de Profile, con título y vuelta al perfil.
- Activity incluye los me gusta recibidos en mis reseñas. En Profile salen las 5 últimas y la vista de detalle muestra todo el historial.

## Vistas sin navegación (2026-12-05)

- Perfil: bloque Stats (gigs del año, salas y nota media) y bloque "Artists you follow" en un párrafo de 4 líneas como mucho; en blanco, los que tienen concierto próximo.
- El perfil se queda con tres pestañas (Profile, Diary, Wishlist). Lists se abre desde su bloque de Profile y tiene vuelta al perfil.
- Al abrir una vista nueva se empieza arriba (antes heredaba el scroll de la anterior).
- Diary: enlace "Edit tags" al final de los filtros.
- Stats, Artists y Tags tienen vuelta a su vista padre.
- Stats: en todas las tablas la primera columna ocupa el espacio libre y la de cifras se ajusta a su contenido, alineada a la derecha.
- Buscar personas se unifica con la lupa (botón Follow y personas sugeridas); `/personas` redirige a `/buscar`.
- Lupa sin texto: "Recent searches" (los 5 últimos resultados abiertos) y solo 3 personas sugeridas, con "Show more".

## Pestañas animadas, Wishlist y me gusta (2026-12-04)

- La pieza negra de las pestañas se desliza hasta la pestaña pulsada (Home, Community y Perfil) y el texto cambia de color a su paso. Sin animación con "reducir movimiento".
- La pestaña "Want to go" del perfil pasa a llamarse "Wishlist".
- Diary en móvil: el corazón va dentro de la fila del concierto, a la derecha.
- El me gusta de un concierto solo aparece en conciertos pasados a los que fui; ya no en los futuros.

## Entrada de los bloques en todas las vistas (2026-12-04)

- Listas, filas, calendario, formularios y tablas aparecen con un fundido y 4 px de desplazamiento; las listas, en cascada (500 ms ease-in-out, 70 ms entre filas, 350 ms como máximo). Lo que queda fuera de pantalla entra al hacer scroll, una sola vez, con 20 px como en seven.co.nz.
- Scroll suave ligero (Lenis) con rueda o trackpad; en táctil se mantiene el nativo. Los títulos no se animan. Se desactiva con "reducir movimiento".

## Following y Followers (2026-12-04)

- Las filas de personas usan el padding de 16 px, radio y separación de las filas de concierto; el botón sigue visible con la fila en hover.

## Animación del menú móvil (2026-12-04)

- El icono de menú y la X ocupan el mismo sitio: no se mueve, solo se transforma.
- El panel a pantalla completa entra desde la derecha (como en acuteacute.com) y los elementos le siguen en cascada; al cerrar sale por el mismo lado.

## Filas sin filetes y hover de bloque (2026-12-04)

- Reseñas: el hover cubre el bloque entero (concierto, autor y texto) con 16 px de padding.
- Salas, listas, tags, artistas, lineup y resultados de la búsqueda rápida pierden los filetes y usan el padding y la separación de las filas de concierto.
- Los filetes quedan para separar bloques de una vista y en Activity.

## Menú animado, búsqueda por artista y fechas en iOS (2026-12-04)

- El menú móvil es una capa a pantalla completa: aparece con fundido, el icono se transforma en la X y los contadores entran de 0 a 100 de opacidad con 10 px de desplazamiento. Desaparece la ruta `/menu` y la franja clara superior.
- El icono de Activity pasa de 2 px a 1,25 px, como el resto (la forma queda pendiente del Figma).
- Al elegir un artista en la búsqueda rápida o en "Most searched", el buscador de Gigs rellena el campo y muestra el chip.
- Campos de fecha: texto "From" / "To" visible en iOS, mismo alto que los demás y con flecha.

## Fuente del menú móvil (2026-12-04)

- Se añade ES Klarheit Plakat (versión TRIAL aportada) en `public/fonts` y el menú móvil la usa en los títulos. Antes de publicar hay que cambiarla por la licencia completa.

## Menú móvil según el Figma (2026-12-04)

- Menú abierto con Gigs, Venues y Community; el contador de Gigs y Venues va en posición absoluta, así no altera la alineación ni la altura de cada elemento.
- Abajo: avatar y usuario (abre el perfil) a la izquierda y Settings con engranaje a la derecha.
- Cabecera móvil: lupa, campana (con el punto lima si hay novedades) y menú.

## Community, campana de Activity y Settings en el perfil (2026-12-04)

- Nueva sección principal **Community** (cabecera y menú) con pestañas **Reviews** y **Lists**. Reviews: Friends / Popular (popular = las más votadas de todo el sitio). Lists: Friends / Your city. El filtro vive en la URL (`?filter=`).
- Los "ver más" de la Home (reviews y listas) abren Community con el filtro ya elegido. `/actividad/resenas` redirige a Community.
- Activity pasa a una campana en la cabecera (con el punto lima si hay novedades) y Settings a un engranaje junto al usuario en el perfil. En móvil el menú sigue con todos los destinos hasta tener su diseño.
- Listas: privadas por defecto; check "Public" al crearlas (y para cambiarlo después). Solo las públicas salen en Community y en los bloques de la Home; una lista privada ajena no se puede abrir. Los datos de ejemplo alternan públicas y privadas.
- "My reviews" pasa al Diary ("Your reviews", con Edit y Delete); las reseñas de amigos viven en Community.

## Venues con nº de gigs, radio sin límite y tags con scroll (2026-12-04)

- Venues: bajo la ciudad de cada sala aparece "12 gigs" (o "1 gig").
- Radio de avisos de artistas: nueva opción "No limit" y el selector pasa a botones del mismo estilo que los chips de tags (sin estilos nuevos).
- Diary en móvil: los chips de tags ya no se apilan, hacen scroll horizontal.

## Interfaz en inglés y check de entrada (2026-12-04)

- Toda la interfaz pasa a inglés, con tono corto y directo: Fui → Went, Quitar → Remove, Voy → Going, Seguir → Follow, Buscar → Search, avisos, ajustes, estadísticas, calendario, mensajes vacíos y de error, textos de accesibilidad y panel de desarrollo. Los contenidos (nombres, reseñas, tags, listas) siguen como están.
- Fechas en formato inglés (JAN, "Fri, 8 Jan 2027"), tiempos relativos ("3 d ago") y notas con punto decimal (4.5).
- El selector "Tengo entrada / No tengo entrada" pasa a un check "Got a ticket" con el mismo estilo que el de Wishlist, en la Wishlist y en la ficha del concierto.

## Wishlist sin redundancias y botón Buscar (2026-12-04)

- En "Próximos" de la Wishlist desaparecen el texto "En tu Wishlist" y el botón "Quitar": cada concierto muestra el check "Wishlist" del listado de la Home, que al pulsarlo lo quita.
- Botón Buscar del buscador de gigs: texto claro y, al pasar el ratón, fondo lima con texto oscuro.

## Textos sin cortar y Like con corazón (2026-12-04)

- Artista, sala y "quién lo añadió" de la fila de concierto en escritorio ya no recortan las descendentes (g, q, y) ni las mayúsculas: 2 px de aire arriba y abajo dentro del `truncate`, sin cambiar la altura de la fila.
- Like es siempre un corazón lima, vacío o lleno, en la ficha del concierto y en el Diario (antes era un botón con texto "Like" / "Quitar like").

## Tipografía de la fila de concierto en escritorio (2026-12-04)

- Mes 14/14, día 24/24, año 14/12; artista 24/24, sala y ciudad 16/16, quién lo añadió 14/12 (tamaño/alto de línea). El móvil no cambia.

## Fila de concierto, reseñas, detalle y buscador en escritorio (2026-12-04)

- Fila de concierto con las medidas del Figma "Latest gigs": 16 px de padding, 24 px entre la línea y el texto, 8 entre líneas y entre filas, hover con radio 12. Título 24, sala 18 y amigos 16. Marcado muestra "Wishlist" con casilla lima; al pasar el ratón aparece "Add to wishlist" (píldora lima). Aplica a Home, Buscar, Perfil, Wishlist, Sala, Listas e Histórico (solo escritorio).
- Reseñas con el mismo margen: el autor y el texto se alinean con el título del concierto.
- Detalle de concierto: Tus acciones, Añadir a una lista, Amigos y Reseñas separados por una línea con 32 px arriba y abajo.
- Buscador de gigs: botón Buscar tras los campos (los filtros se aplican al pulsarlo), campos de fecha con calendario y chips bajo el número de resultados. Cada chip se quita con su X y refiltra al momento sin pulsar Buscar.

## Calendario mensual sin scroll (2026-12-03)

- El calendario (Wishlist y ficha de sala) encaja en el ancho sin scroll horizontal, como Google Calendar y Calendario de Apple: 7 columnas iguales, mes y año arriba con flechas, día de hoy en lima.
- Cada día muestra chips de una línea con el cartel: 2 en móvil y 3 en escritorio, con "+N" si hay más. En escritorio el chip enlaza al concierto; en móvil, pulsar el día lista sus conciertos debajo (también en escritorio).

## Perfil: pestañas bajo la cabecera (2026-12-03)

- En el perfil propio, la cabecera (avatar, usuario, cifras, nombre, ciudad y bio) va arriba y las pestañas (Profile, Diary, Want to go, Lists) justo debajo. La cabecera se mantiene en todas las pestañas y en el resto de secciones de `/perfil` (Ajustes, Siguiendo, Seguidores...).
- El perfil de un amigo no tiene pestañas (solo Profile), así que se queda igual.

## Títulos de sección con enlace (2026-12-03)

- Título con enlace: en reposo, texto gris con flecha lima; al pasar el cursor, el texto pasa a lima (Figma "Frame 120/121").
- Título sin enlace: sin flecha ni hover, solo texto gris.

## Artistas separados, Activity a 14 px y acciones de la ficha (2026-12-03)

- Importación del Excel: los artistas se separan también por "," y por "con" (fuera de paréntesis y corchetes), además de "+". Ej.: "Ernesto Artillo con Rocío Molina, Niño de Elche, ..." pasa a ser un cartel de varios artistas. Se descartan "etc." y los "y/and" sobrantes al inicio de un trozo. Excepción: "Kitty, Daisy and Lewis". Algunos nombres de eventos que no son artistas (títulos largos con coma) se parten también; los "y" no se separan porque hay muchos grupos con "y" en el nombre.
- Al regenerar el conjunto reales cambian los ids de conciertos y artistas, y se restablece el estado local guardado en el navegador.
- Activity: texto a 14 px en móvil y escritorio; en escritorio la acción "Voy" va alineada a la derecha.
- Ficha: en la misma línea solo Voy y Like (en conciertos pasados, Fui/Quitar Fui y Like); estado de entrada, reseña y "Añadir a una lista" van debajo, cada uno en su línea.

## Correcciones de escritorio y móvil (2026-12-03)

- Resultados de búsqueda de conciertos: una sola columna a ancho completo en escritorio.
- Ficha de concierto, "Tus acciones": en escritorio, Voy, Like, estado de entrada y "Añadir a una lista" van en una línea con 16 px entre ellos (la reseña propia sigue debajo a ancho completo).
- Móvil: 40 px entre reseñas (Home, actividad de amigos y ficha). Escritorio sin cambios.
- Ajustes: formularios sin caja; las secciones se separan con filete.
- Diario: el filtro por tag pasa de select a chips (Todos + un chip por tag).

## Home › Reviews: más aire en el filete (2026-12-03)

- El filete entre "Latest reviews added by your friends" y "Popular reviews" pasa de 24 a 32 px por arriba y por abajo en móvil, como en el Figma. Los filetes de Gigs se quedan en 24 px (así los pide el Figma). Escritorio sin cambios.

## Barra de vuelta en las pantallas sin pestañas (2026-12-03)

- Nuevo `BackBar`: **Back** vuelve a la pantalla de la que se viene (Home, un perfil, una búsqueda...) y, cuando hay sección padre, un acceso a ella a la derecha (Gigs en la ficha de concierto, Venues en la sala, Lists en una lista, Reviews o Home en las actividades de amigos).
- Si se entra directo por enlace (sin historial dentro de la app), Back va a la sección padre o a la Home.
- Lo llevan todas las pantallas con el marco `Page` (ficha, sala, lista, avisos, personas, actividades de amigos, 404) y el perfil de un amigo. La prop `back` de `Page` pasa a llamarse `parent`.

## Venues: sin municipios apuntados como sala (2026-12-03)

- El listado de Venues ya no incluye entradas que son un municipio y no una sala (nombre igual al de una ciudad del catálogo o vacío: "Bilbao", "Barcelona", "Granollers", "Chapinería", "????"...). Son 27 de 1.023 en el conjunto reales; el listado queda en 996 salas.
- Los conciertos que tenían ese "lugar" (121) se mantienen en el catálogo y en las búsquedas; solo desaparece la sala falsa del listado. Una sala real que tenga el nombre de una ciudad quedaría oculta (no hay ninguna ahora).

## Venues: buscador por país y ciudad (2026-12-03)

- Nueva pantalla `/venues` (destino Venues del menú y de la cabecera): selectores de país y ciudad arriba y, debajo, el listado de salas (nombre, ciudad y país) con enlace a la ficha de sala y "Mostrar más" de 30 en 30.
- Se precarga la ciudad del usuario y el país de sus salas; se pueden vaciar para ver todas. Cambiar el país vacía la ciudad. La ciudad solo ofrece las del país elegido.
- La lupa de la cabecera sigue abriendo `/buscar` (usuarios, grupos y salas por nombre); la ficha de sala vuelve a `/venues`.
- Aviso sobre los datos reales: el Excel de Madrid trae municipios como si fueran salas (por ejemplo "Bilbao"), y salen en el listado. Pendiente de limpiar en la importación.

## Corrección: Want to go salía vacía y no se veía lo guardado con Voy (2026-12-03)

- **Causa:** al mover la Wishlist a `/perfil/wishlist` (fase 3) las dos rutas quedaron cruzadas: `/perfil/wishlist` redirigía a sí misma y la pantalla colgaba de `/wishlist`. La pestaña Want to go se veía vacía aunque Voy sí se guardaba (en localStorage).
- **Arreglo:** `/perfil/wishlist` muestra la Wishlist y `/wishlist` redirige a ella. Comprobado en el navegador (conjuntos dummy y reales): Voy en un concierto futuro lo añade a Want to go y sobrevive a recargar.

## Activity pasa al final de Profile (2026-12-03)

- Activity deja de ser pestaña: Perfil queda con Profile, Diary, Want to go y Lists (4 pestañas, más aire para cada una).
- Al final de Profile, bloque **Activity** con las últimas 10 acciones (Fui a, Voy a ir a, Reseñé), con la flecha de "ver todo" en el título como el resto de bloques; abre `/perfil/actividad`. En el perfil de un contacto se ve el bloque sin enlace.
- El perfil devuelve ahora 10 acciones recientes en lugar de 8.

## Pestañas sin margen gris lateral (2026-12-03)

- Se quita el margen gris a los lados de la pista: la pestaña activa (negra) llega al borde. Los 16 px son el aire del negro alrededor del texto cuando hay espacio (Home: más de 30 px); si no, el ancho se reparte a partes iguales (Perfil con 5 pestañas deja unos 9 px en "Profile" a 393 px).

## Pestañas de Home y Perfil: reparto del espacio (2026-12-03)

- Margen lateral de 16 px en la pista y el resto repartido a partes iguales entre las pestañas, la activa incluida (antes la pieza activa y los textos quedaban mal repartidos). Home y Perfil usan el mismo reparto.
- Si un texto no cabe en su parte ("Want to go" en Perfil con 5 pestañas), esa columna crece lo justo en lugar de partir el texto. Comprobado a 360, 393 y 1440 px.

## Agenda de newsletters en el conjunto reales (2026-12-03)

Incorpora el Excel "Agenda conciertos (email).xlsx" de Drive (conciertos extraídos de las newsletters de sellos y grupos).

- **Origen:** `data/source/agenda-email-raw.json`, 246 filas del 30/11/2026 al 28/11/2027, de 148 ciudades y 20 países (solo 15 de España). Importación con `node scripts/import-agenda-email.mjs`.
- **Resultado:** 244 conciertos nuevos (2 ya estaban en la base), 17 artistas nuevos (12 ya existían) y 215 salas nuevas (8 ya existían). Filas de la misma fecha y sala se unen; los carteles con comas ("Mudhoney, The Damned") se separan.
- **Salas del extranjero:** llevan su país (el filtro de país ya lo lista) y las coordenadas de su ciudad (`data/source/agenda-cities.json`, aproximadas porque el Excel no trae dirección).
- **Seed:** el conjunto reales pasa a 11.034 conciertos, 9.369 artistas y 1.023 salas. El conjunto dummy no cambia. Como cambia la secuencia aleatoria, las asistencias, reseñas y listas ficticias de reales se regeneran.
- **Pendiente:** el Excel guarda enlace de origen por fila; aún no se muestra en la ficha.

## Pogo fase 3: ficha, contacto, resto de pantallas, listas y buscador (2026-12-03)

- **Perfil en escritorio:** los favoritos pasan a una sola columna a ancho completo, como Recent gigs.
- **Ficha de concierto y perfil de contacto:** estilo Pogo. El contacto reutiliza el cuerpo del perfil propio (`ProfileBody`), con botón de seguir en lugar de enlaces de edición.
- **Estilo antiguo:** todas las pantallas cuelgan del marco `Page` (zona clara con título y panel oscuro). Las pantallas heredadas (Reseñas, Tags, Estadísticas, Personas, Artistas, Ajustes, Suscripción, Actividad) reciben el estilo oscuro con el ámbito `.pogo-dark` en `index.css`. Se eliminan `home.tsx` y `Conciertos.tsx`; `/conciertos` y `/wishlist` redirigen.
- **Pestaña Lists:** las 4 últimas listas de amigos y las 4 últimas creadas en tu ciudad, con filas como las de conciertos. `Gigslist.createdAt` es opcional; las listas semilla usan una fecha derivada.
- **Buscador de gigs:** recuerda las últimas 5 búsquedas (localStorage, con "Borrar historial") y muestra "Most searched in {ciudad}". En el mock la popularidad se estima con wishlists, likes y asistencias; el adaptador real necesitará un registro de búsquedas por ciudad (`getPopularSearches`).

## Pogo: escritorio, hover, VOY marcado, logo y menú (2026-12-03)

Segunda fase del rediseño, ya con los diseños de escritorio (1440 px) del Figma.

- **Logo:** el logotipo trazado del artboard Home móvil, como SVG en línea (`Logo` en `Layout.tsx`), en el color del texto; también en el menú.
- **Menú móvil:** titulares con ES Klarheit Plakat (`--font-menu`). En el Figma es una versión TRIAL: hasta que se añada el archivo con licencia en `public/fonts/ES-Klarheit-Plakat.woff2` se ve la del sistema en negrita.
- **VOY marcado:** móvil, casilla lima antes de la flecha; escritorio, casilla y "Voy a ir" siempre visibles (pulsar lo quita). El botón VOY pasa a lima sólido con radio 8; ya guardado, queda con borde lima.
- **Hover de escritorio** (Desktop 01_Home): la fila se pinta zinc-900 con radio 8 y aparece VOY; se aplica a conciertos, reseñas, favoritos, recientes, listas, cabeceras de sección y pestañas. Los hovers de pestañas, cabecera y enlaces no están en el Figma: son una extrapolación.
- **Escritorio:** columna de 808 px, cabecera de 96 px con lupa, avatar y usuario, y Gigs, Venues, Activity y Settings. Home con título de 48 px sobre las pestañas (a ancho completo), filas de 71 px con fecha de 80 px, secciones apiladas en una columna y reseñas con corazón y recuento. Perfil con avatar de 80 px y favoritos a dos columnas.
- **Texto:** el título de la Home pasa de "Counter" a "{ciudad} Gigs", como en el Figma.

## Rediseño Pogo: Home, perfil, menú y buscadores (2026-12-03)

Primera fase del rediseño del Figma "Pogo" (pantallas móviles de 393 px, con una versión de escritorio recreada sin diseño). Marca nueva: **Pogo**.

- **Tokens:** escala zinc del Figma (50, 100, 200, 300, 400, 500, 700, 900 y 950, donde 900 = `#27272a` y 950 = `#18181b`) y acento lima `#deff4c` (`--color-pogo-*` en `src/index.css`). Los tamaños de texto, interlineados y espaciados de cada pieza siguen las medidas del Figma.
- **Tipografía:** la del sistema (SF en iOS y macOS, Roboto en Android). Los titulares y el logotipo salen en la misma familia en negra; cuando haya fuente propia se cambia en `--font-sans` y `--font-display`.
- **Cabecera y menú:** logotipo, lupa y menú con punto lima si hay avisos nuevos. El menú es una pantalla completa (`/menu`) con Profile, Gigs, Venues, Activity y Settings; Gigs y Venues llevan su contador. En escritorio los destinos van en la cabecera.
- **Home (`/`, `/reviews`, `/lists`):** pestañas Concerts, Reviews y Lists, "Madrid Counter" con sus cifras y un panel oscuro por pestaña. Los conciertos de los contactos se agrupan por concierto ("Elena R., Julio R. y 32 más lo añadieron"). En móvil, deslizar una fila deja ver **VOY** (guarda en Wishlist); en escritorio va siempre visible. La Home ya no cambia de modo: sin contactos, esos bloques avisan y el de tu ciudad se mantiene.
- **Perfil (`/perfil`):** avatar, usuario y cifras, y panel con Favorites, Recent gigs y Listas. Pestañas Profile, Diary, Want to go (`/perfil/wishlist`), Activity (`/perfil/actividad`, nueva) y Lists.
- **Search (`/buscar`) y Search Gigs (`/buscar/gigs`):** buscador de usuarios, grupos y salas, y filtros por artista, país, ciudad, sala y fechas (DD/MM/AA), con los resultados en el panel oscuro. Nuevo filtro de país en los datos.
- **Datos:** `HomeFeed` ahora trae a la vez contactos, ciudad, reseñas populares y contadores (nuevos conciertos y reseñas de los últimos 30 días, Wishlist). `GigFacets` añade países y total de conciertos.
- **Sin diseño todavía:** Ficha, Sala, Wishlist, Avisos, Histórico, Listas, Reseñas, Tags, Estadísticas, Ajustes y las pantallas de "ver más" mantienen su contenido dentro del marco nuevo, con la paleta nueva pero sin rediseñar. "Venues" del menú lleva al buscador, porque no hay listado de salas. "Change city" lleva a Ajustes.

## Salas sin duplicados y con su ciudad (2026-11-24)

- **Ciudad primero:** las salas se comparan siempre dentro de la misma ciudad (`scripts/lib/venue-key.mjs`, usada por la importación del Excel y por el seed). La clave ignora mayúsculas, tildes, puntuación, el contenido entre paréntesis, la palabra "Madrid" y palabras genéricas (Sala, Club, Teatro, Auditorio, Café, Bar, artículos...). "Sala But", "But" y "Sala But (Madrid)" son la misma sala.
- **Ciudades corregidas:** el Excel pone "Madrid" en todas las salas. `data/source/venue-cities.json` asigna su ciudad real a 35 nombres, como "Dabadaba (Donosti)" (San Sebastián), "Auditorio Miguel Ríos (Rivas Vaciamadrid)" o "Plaza Toros Getafe". Hay 29 ciudades y municipios con coordenadas aproximadas. Así las salas casan con las de Songkick de su ciudad.
- **Alias:** `data/source/venue-aliases.json` unifica casos que la clave no cubre (el Palacio de Deportes, Wizink Center y Movistar Arena como una sola sala, "La Sala" del Movistar Arena, Ca2M Móstoles, Wurlitzer) y marca nombres que no deben unirse.
- **Songkick también:** las salas duplicadas dentro de Songkick se unifican en el seed (por ejemplo "Copérnico" y "Sala Copérnico").
- **Resultado:** de 946 a 808 salas (138 duplicados unidos), 0 claves repetidas por ciudad. Eventos ya presentes en Songkick: de 8 a 32. Conciertos: 10.790. El conjunto dummy no cambia.
- **No se unen** salas parecidas pero distintas (Razzmatazz 2 y 3, Pabellón 2 y 12 de IFEMA, Nave 10 y 11 de Matadero).

## Artistas sin duplicados (2026-11-24)

Corrige duplicados como "Lagos de Hinault", "Lo Lagos de Hinault" y "Los Lagos de Hinault", que la primera normalización no detectaba.

- **Clave de comparación común** (`scripts/lib/artist-key.mjs`, usada por la importación del Excel y por el seed): ignora mayúsculas, tildes, puntuación, espacios, el artículo inicial (El, La, Los, Las, Lo, The, Les, Els, L') y "y/&/and/i".
- **Erratas:** `data/source/artist-aliases.json` recoge 80 nombres con su grafía correcta y las grafías erróneas que se unifican con ella (por ejemplo "Mulatu Astakte" y "Kamashi Washington"). Se puede editar a mano; solo incluye casos claros.
- **Songkick también:** los duplicados dentro de los artistas de Songkick se unifican en el seed.
- **Resultado:** de 9.523 a 9.352 artistas (171 duplicados unidos), 0 claves repetidas en la base y ningún concierto con el mismo artista dos veces. Los nombres en cirílico, que antes se descartaban, ahora se conservan. El conjunto dummy no cambia.
- **No se unen solos** los nombres que difieren en una letra y podrían ser artistas distintos (Bob Dylan y Bob Vylan, Ana Muñiz y Ana Muñoz). Si hay más erratas, se añaden al fichero de alias.

## Función intermedia de setlist.fm (2026-11-24)

- **`api/setlist.ts`:** busca conciertos por artista (y fecha opcional) y devuelve fecha, artista, sala y enlace de atribución. No devuelve ni usa los temas del setlist.
- **Condiciones de setlist.fm:** clave solo en el servidor (`SETLISTFM_API_KEY`, ver `.env.example`), caché de 10 minutos, sin guardar datos, solo uso no comercial.
- **`vercel.json`:** la regla de reescritura a `index.html` excluye `/api/`.
- Aún no hay interfaz que la use. Probada solo con respuestas simuladas.

## Datos bajo demanda y selector reales/dummy (2026-11-24)

- **Dos conjuntos:** `npm run seed` genera `data/reales/` (Songkick y Excel) y `data/dummy/` (todo inventado: 120 artistas, 40 salas, 300 conciertos). El conjunto reales es idéntico al anterior (mismo md5).
- **Carga bajo demanda:** los JSON ya no van en el bundle principal (de 4,5 MB a ~355 KB). Cada fichero es un trozo aparte y solo se descargan los del conjunto elegido. El adaptador mock usa `await` de nivel superior (`build.target: es2022`), y `index.html` muestra "Cargando datos…" mientras llegan.
- **Selector en el pie:** "Datos: Reales | Dummy". Cambiarlo recarga la página y se recuerda en `localStorage`. Cada conjunto guarda su propio estado (Fui, notas, listas, follows…).
- Por defecto se abre Reales. Solo aparece con el adaptador mock.

## Eventos Excel (2026-11-24)

Añade los eventos reales del Excel (pasados y futuros) como datos de ejemplo.

- **Origen:** `data/source/excel-events-raw.json`, 10.098 eventos de Madrid entre sep 2013 y nov 2027 (266 futuros), con fecha, sala y artistas.
- **Importación:** `scripts/import-excel-events.mjs`. Separa los artistas por `+` ("A + B", "A+ B", "A (+ B)") y descarta ruido ("18+", "...", "Ganglios +").
- **Artistas normalizados:** cada nombre se compara con los de la base sin distinguir mayúsculas, tildes, puntuación ni espacios. 229 ya existían; se han creado 8.848 nuevos (sin género). Las grafías distintas del mismo artista dentro del Excel se unifican con la más frecuente.
- **Salas:** 48 ya existían y se han creado 678 nuevas. El Excel no trae dirección ni coordenadas: se usan coordenadas aproximadas del centro de Madrid.
- **Eventos:** 10.084 importados. Se descartan 7 ya presentes en Songkick (misma fecha y sala) y 7 sin artista. Cartel limitado a 10 artistas. Sin hora en origen: se reparte entre las 20 y las 22.
- **Seed:** `scripts/seed.mjs` suma estos datos a los de Songkick. Resultado: 10.815 conciertos, 9.523 artistas y 946 salas. Desaparecen los conciertos pasados sintéticos. Sigue siendo reproducible.
- **Peso:** el bundle de JS pasa de ~1,3 MB a ~4,5 MB (1,4 MB comprimido).
