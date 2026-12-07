# Generador de Paletas

Proyecto Integrador del Módulo 1 de Full Stack en SoyHenry.

Aplicación web estática que genera paletas de colores aleatorias y armónicas con un solo botón. Pensada como herramienta interna para **Colorfly Studio**, una agencia de branding que necesita crear propuestas de color de forma rápida.

**Demo:** https://hquimbita.github.io/ProyectoM1_Holguer/

---

## Funcionalidades

- Generar una paleta con el botón **Generar paleta**.
- Elegir el tamaño de la paleta: **6, 8 o 9 colores**.
- Elegir el formato del código: **HSL** o **RGBA**.
- Elegir el estilo de la paleta: **Vibrante, Pastel, Oscura, Apagada o Neón**.
- Cada color se muestra con su **código HEX** y su código en el formato elegido.
- Aviso de confirmación (toast) al generar una paleta.
- Al abrir la página se genera una primera paleta automáticamente.
- Al cambiar el formato, los códigos se actualizan al instante sin cambiar los colores.
- Diseño adaptable: en escritorio **toda la aplicación cabe en una sola pantalla, sin desplazarse**: los controles van a la izquierda, la paleta a la derecha y las tarjetas se estiran para ocupar el alto disponible. La cuadrícula se adapta al tamaño (6 → 2 filas de 3, 8 → 2 filas de 4, 9 → 3 filas de 3). En celular se apila en 2 columnas.

### Extras (extra credit)

- **Copiar al portapapeles:** al hacer clic en un color se copia su HEX y aparece un aviso.
- **Bloqueo de colores:** el candado de cada tarjeta mantiene ese color al generar una paleta nueva.
- **Paletas guardadas en localStorage:** el botón *Guardar paleta* guarda la paleta actual (hasta 12). Se pueden volver a cargar o eliminar, y se conservan al recargar la página.
- **Animaciones sutiles:** las tarjetas aparecen con un fundido escalonado. Se desactivan si el sistema del usuario pide reducir el movimiento.
- **Mejoras visuales de UI:** diseño basado en el sistema de diseño generado con Google Stitch.

## Cómo usarla

1. Elige el tamaño de la paleta (6, 8 o 9 colores).
2. Elige el estilo de la paleta y el formato del código (HSL o RGBA).
3. Pulsa **Generar paleta**.
4. Cada vez que pulses el botón se genera una paleta nueva con la configuración elegida.
5. Haz clic en un color para copiar su HEX.
6. Usa el candado de un color para conservarlo en la próxima paleta.
7. Pulsa **Guardar paleta** para guardarla en la lista de *Paletas guardadas*; haz clic en una paleta guardada para volver a cargarla.

## Cómo ejecutarla localmente

No necesita instalación ni dependencias.

1. Clona el repositorio:
   ```
   git clone https://github.com/hquimbita/ProyectoM1_Holguer.git
   ```
2. Abre el archivo `index.html` en el navegador.

Opcional: en VS Code, con la extensión **Live Server**, haz clic derecho sobre `index.html` → **Open with Live Server**, y la página se recargará sola al guardar cambios.

## Cómo desplegarla en GitHub Pages

1. Sube el proyecto a un repositorio **público** de GitHub, con `index.html` en la raíz.
2. En el repositorio, ve a **Settings → Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**.
4. Selecciona la rama **main** y la carpeta **/ (root)**, y pulsa **Save**.
5. Al cabo de uno o dos minutos, la página queda publicada en `https://USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Estructura del proyecto

```
ProyectoM1_Holguer/
├── index.html      → estructura de la página
├── README.md       → esta documentación
├── css/
│   └── styles.css  → estilos
└── js/
    └── app.js      → lógica de la aplicación
```

## Tecnologías

HTML5, CSS3 y JavaScript sin frameworks ni librerías. Git y GitHub para el versionado, y GitHub Pages para el despliegue.

---

## Decisiones técnicas

### Generación de colores: la rueda HSL

En lugar de generar valores RGB al azar, los colores se generan en el modelo **HSL** (tono, saturación y luminosidad), porque permite controlar la armonía de la paleta:

- El **tono (H)** se reparte de forma pareja por la rueda de 360°: `paso = 360 / tamaño` (60° para 6 colores, 45° para 8 y 40° para 9).
- El **punto de inicio** es aleatorio entre 0 y el paso, para que cada paleta sea distinta sin perder el reparto parejo. Con ese rango el tono nunca supera los 360°.
- La **saturación** se limita a 55–90 %, para evitar grises (saturación baja) y colores chillones (saturación muy alta).
- La **luminosidad** se limita a 35–75 %, para evitar colores casi negros o casi blancos, donde el tono no se distingue.

### Estilos de paleta

Cada estilo usa el mismo reparto de tonos por la rueda, pero con otros rangos de saturación (S) y luminosidad (L):

| Estilo | S | L | Resultado |
|---|---|---|---|
| Vibrante | 55–90 % | 35–75 % | colores vivos y variados (el original) |
| Pastel | 45–75 % | 78–88 % | claros y suaves |
| Oscura | 45–80 % | 18–32 % | profundos |
| Apagada | 15–35 % | 35–60 % | tonos tierra, poco saturados |
| Neón | 95–100 % | 50–60 % | saturación máxima |

Los rangos están en un solo objeto (`STYLES`) en `app.js`, así que agregar un estilo nuevo es agregar una línea.

### Conversión de códigos

- **HSL → RGB:** la rueda se divide en 6 sectores de 60°. En cada uno, un canal está al máximo, otro hace una rampa y el tercero vale 0. Después se ajusta por la luminosidad y se escala a 0–255.
- **RGB → HEX:** cada canal se convierte a base 16 con dos dígitos (`toString(16)` + `padStart`) y se unen como `#RRGGBB`.
- **RGBA** se muestra con opacidad 1, porque las paletas son colores sólidos.

### Estructura del código JavaScript

El archivo `app.js` está dividido en funciones pequeñas, cada una con una sola responsabilidad: leer las entradas, generar los colores, convertir los códigos, pintar las tarjetas y mostrar el aviso. La función `generatePalette` las llama en orden, y se ejecuta al cargar la página y con cada clic en el botón.

Las entradas se leen **en el momento del clic**, no al cargar la página, para usar siempre la configuración actual.

### Estado de la aplicación

La paleta que se muestra se guarda en la variable `currentColors`, donde cada color es `{ h, s, l, locked }`. Así, cambiar el formato solo vuelve a pintar los mismos colores, y al generar una paleta nueva se conservan los que tienen `locked: true`.

### Estilos aplicados desde JavaScript

Todos los estilos están en `styles.css`, salvo el color de fondo de cada muestra, que se asigna con `element.style.backgroundColor`. Es la forma estándar de aplicar un valor que solo existe al ejecutarse: los colores son aleatorios, así que no se pueden escribir de antemano en la hoja de estilos.

### Depuración

Durante el desarrollo usé las DevTools del navegador: la consola para probar cada función por separado (por ejemplo `generateColors(6)` o `rgbToHex(hslToRgb(17, 78, 58))`) y encontrar errores, y la pestaña Elements para revisar las tarjetas creadas por JavaScript.

### HTML semántico y accesibilidad

- Estructura con `header`, `main`, `section` y `footer`.
- Cada grupo de opciones va en un `fieldset` con su `legend`, y cada opción tiene su `label` asociado (`for` = `id`).
- Las opciones se muestran como "pastillas": el `input` sigue existiendo para el teclado y los lectores de pantalla, y el estilo se aplica al `label`.
- Foco visible en todos los controles al navegar con el teclado.
- Contraste suficiente entre texto y fondo.
- El aviso usa `role="status"` y `aria-live="polite"`, para que los lectores de pantalla lo anuncien.
- Cada muestra de color es un botón con una etiqueta accesible, por ejemplo "Copiar #E77040", y el candado indica su estado con `aria-pressed`.
- El aviso se oculta también para los lectores de pantalla cuando no está visible.

### Convenciones

- Identificadores en inglés: ids en *kebab-case* (`palette-container`) y variables y funciones en *camelCase* (`generatePalette`). Los textos visibles están en español.
- Commits con el formato *Conventional Commits* (`feat:`, `style:`, `docs:`…).
- Los colores, fuentes y espacios del diseño se definen una sola vez como variables CSS en `:root`.

---

## Uso de inteligencia artificial

Durante el proyecto usé dos herramientas de IA.

### Claude (Anthropic), como tutor

Lo usé como profesor durante todo el desarrollo:

- **Análisis antes de programar:** definimos las entradas, el proceso y las salidas de la aplicación, y aprendí cómo funcionan los modelos de color RGB, HEX y HSL con ejemplos interactivos.
- **Diseño del algoritmo:** el reparto de tonos por la rueda (paso = 360 / n, con inicio aleatorio) lo deduje yo con preguntas guiadas.
- **Revisión de código:** escribí el HTML y gran parte del JavaScript, y Claude revisó cada parte y me explicó los errores. Por ejemplo: rutas con barra invertida de Windows, comillas que chocaban dentro de un selector, un `1` escrito en lugar de la letra `l` en la fórmula del offset, o un label que no coincidía con el id de su input.
- **Código generado:** la función `hslToRgb` (una fórmula estándar), la función `renderPalette`, la parte del aviso, la hoja de estilos `styles.css` y los extras (copiar, bloquear, guardar y animaciones) fueron escritos por Claude a mi pedido, a partir del diseño definido, y después los revisé y probé.
- **Revisión como evaluador:** le pedí que revisara la demo publicada contra la consigna. A partir de esa revisión corregí que el cambio de formato no actualizaba los códigos y que el aviso seguía disponible para lectores de pantalla aunque no se viera, y cambié el diseño de escritorio para que la paleta se vea completa sin bajar.

### Google Stitch, para el diseño visual

Usé Stitch para pasar del boceto de estructura a un diseño visual. El prompt fue:

```
Design a minimalist web app called "Generador de Paletas" (color palette generator) for a branding agency. All UI text must be in Spanish. Create two screens: desktop (1280px) and mobile (390px).

Layout, top to bottom:
1. Header: title "Generador de Paletas" and subtitle "Crea paletas armónicas de colores con un clic."
2. Controls panel (white card) titled "Configura tu paleta" with:
   - A radio group "Tamaño de la paleta" with 3 options as pill-shaped toggles: "6 colores", "8 colores", "9 colores" (6 selected).
   - A radio group "Formato del código de colores" with 2 options: "HSL", "RGBA" (HSL selected).
   - A primary button "Generar paleta".
3. Results section titled "Paleta generada": a grid of 6 color cards (3 columns on desktop, 2 on mobile). Each card has a large color block on top, the HEX code below in bold monospace, and the HSL code in smaller gray monospace.
4. Footer: "Realizado por Holguer Quimbita" and a link "Ver el código en GitHub".
5. A toast notification floating at the bottom center: "Paleta de 6 colores generada".

Style: clean and neutral so the palette colors stand out. Off-white background (#F6F5F2), white cards with thin light-gray borders, near-black text (#18181B), 12px rounded corners. Inter for body text, Space Grotesk for headings, a monospace font for color codes. No gradients, no shadows, no decorative illustrations.

Accessibility: high text contrast, visible focus states on all controls, touch targets at least 44px tall, the selected radio option clearly marked with a thicker dark border.
```

**Cómo influyó:** como el prompt era específico (estructura, textos, colores exactos y tipografías), alrededor del 80–90 % del resultado vino de decisiones ya tomadas. Stitch aportó el acabado: la fuente monoespaciada, los controles en una fila en escritorio, el ícono del aviso y la escala de tamaños de letra. También exportó un sistema de diseño (`DESIGN.md`) cuyos valores usé como variables CSS.

Después hice un segundo prompt abierto, que fijaba solo la funcionalidad, para explorar otros estilos. Me propuso tres direcciones (suiza, oscura y editorial cálida). Me quedé con la neutra original, porque es la única en la que lo único con color son las muestras de la paleta, que es el propósito de la herramienta.

**Lo que descarté:** las pantallas extra que sugirió Stitch (detalle de color, exportar paleta e historial) por estar fuera del alcance del MVP, y su código exportado, porque usaba Tailwind (fuera del stack de la consigna). Sí tomé tres técnicas de accesibilidad de ese código: los radios como pastillas, el foco visible y la etiqueta accesible en cada muestra.

Las capturas de los diseños y de los prompts están en la carpeta de Google Drive de la entrega.

---

## Autor

**Holguer Quimbita** — [github.com/hquimbita](https://github.com/hquimbita)
