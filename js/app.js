// 1. Elementos del DOM
const generateButton = document.getElementById("btn-generate");
const paletteContainer = document.getElementById("palette-container");
const toast = document.getElementById("toast");
const saveButton = document.getElementById("btn-save");
const savedList = document.getElementById("saved-list");
const savedEmpty = document.getElementById("saved-empty");
const formatRadios = document.querySelectorAll('input[name="format"]');

// Estado: la paleta que se está mostrando ahora
// Cada color es { h, s, l, locked }
let currentColors = [];

// 2. Leer las entradas
function readSettings() {
    const size = Number(document.querySelector('input[name="size"]:checked').value);
    const format = document.querySelector('input[name="format"]:checked').value;
    const style = document.querySelector('input[name="style"]:checked').value;
    return { size, format, style };
}

// 3. Generar los colores
function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min) + min);
}

// Rangos de saturación (s) y luminosidad (l) de cada estilo, en %
const STYLES = {
    vivid:  { s: [55, 90],  l: [35, 75] },   // colores vivos y variados
    pastel: { s: [45, 75],  l: [78, 88] },   // claros y suaves
    dark:   { s: [45, 80],  l: [18, 32] },   // profundos
    muted:  { s: [15, 35],  l: [35, 60] },   // apagados, tipo tierra
    neon:   { s: [95, 100], l: [50, 60] }    // saturación máxima
};

function generateColors(size, style = 'vivid') {
    const range = STYLES[style];
    // Antes del for: se calcula una sola vez
    const step = 360 / size;
    const start = randomBetween(0, step);
    const colors = [];

    // Dentro del for: se repite una vez por cada color
    for (let i = 0; i < size; i++) {
        const h = start + i * step;
        const s = randomBetween(range.s[0], range.s[1]);
        const l = randomBetween(range.l[0], range.l[1]);
        colors.push({ h, s, l });
    }

    // Después del for: devuelve la lista completa
    return colors;
}

// 4. Convertir los códigos
function toHex(value) {
    return value.toString(16).padStart(2, '0').toUpperCase();
}

function rgbToHex(rgb) {
    return '#' + toHex(rgb.r) + toHex(rgb.g) + toHex(rgb.b);
}

function hslToRgb(h, s, l) {
    s = s / 100;
    l = l / 100;

    const chroma = (1 - Math.abs(2 * l - 1)) * s;
    const ramp = chroma * (1 - Math.abs((h / 60) % 2 - 1));
    const offset = l - chroma / 2;

    let r, g, b;
    if (h < 60) {
        r = chroma; g = ramp; b = 0;
    } else if (h < 120) {
        r = ramp; g = chroma; b = 0;
    } else if (h < 180) {
        r = 0; g = chroma; b = ramp;
    } else if (h < 240) {
        r = 0; g = ramp; b = chroma;
    } else if (h < 300) {
        r = ramp; g = 0; b = chroma;
    } else {
        r = chroma; g = 0; b = ramp;
    }

    return {
        r: Math.round((r + offset) * 255),
        g: Math.round((g + offset) * 255),
        b: Math.round((b + offset) * 255)
    };
}

function formatCode(color, rgb, format) {
    if (format === 'hsl') {
        return `hsl(${color.h}, ${color.s}%, ${color.l}%)`;
    }
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`;
}

// 5. Pintar las tarjetas
const LOCK_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const UNLOCK_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

// Actualiza el botón del candado según el estado del color
function updateLockButton(button, card, color, hex) {
    button.innerHTML = color.locked ? LOCK_ICON : UNLOCK_ICON;
    button.setAttribute('aria-pressed', color.locked);
    button.setAttribute('aria-label', color.locked ? `Desbloquear ${hex}` : `Bloquear ${hex}`);
    card.classList.toggle('locked', color.locked);
}

function renderPalette(colors, format, animate = true) {
    // Vaciar el contenedor
    paletteContainer.innerHTML = '';
    paletteContainer.dataset.size = colors.length;   // el CSS usa este dato para elegir las columnas

    colors.forEach((color, index) => {
        // Calcular rgb y hex
        const rgb = hslToRgb(color.h, color.s, color.l);
        const hex = rgbToHex(rgb);

        // Crear la tarjeta
        const card = document.createElement('article');
        card.className = 'color-card';
        if (animate) {
            card.classList.add('animate');
            card.style.setProperty('--i', index);   // retraso escalonado de la animación
        }

        // Bloque de color: es un botón que copia el HEX
        const swatch = document.createElement('button');
        swatch.type = 'button';
        swatch.className = 'color-swatch';
        swatch.style.backgroundColor = hex;
        swatch.setAttribute('aria-label', `Copiar ${hex}`);
        swatch.addEventListener('click', () => copyHex(hex));

        // Botón del candado
        const lockButton = document.createElement('button');
        lockButton.type = 'button';
        lockButton.className = 'lock-btn';
        updateLockButton(lockButton, card, color, hex);
        lockButton.addEventListener('click', () => {
            color.locked = !color.locked;
            updateLockButton(lockButton, card, color, hex);
        });

        // Párrafo del HEX
        const hexText = document.createElement('p');
        hexText.className = 'color-hex';
        hexText.textContent = hex;

        // Párrafo del código
        const codeText = document.createElement('p');
        codeText.className = 'color-code';
        codeText.textContent = formatCode(color, rgb, format);

        // Armar la tarjeta y meterla en el contenedor
        card.append(swatch, lockButton, hexText, codeText);
        paletteContainer.append(card);
    });
}

// 6. Mostrar el toast
let toastTimer;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('visible');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('visible');
    }, 2000);
}

// Copiar el HEX al portapapeles
async function copyHex(hex) {
    try {
        await navigator.clipboard.writeText(hex);
        showToast(`${hex} copiado`);
    } catch (error) {
        showToast('No se pudo copiar el color');
    }
}

// 7. Paletas guardadas (localStorage)
const STORAGE_KEY = 'colorfly-saved-palettes';
const MAX_SAVED = 12;

function loadSavedPalettes() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (error) {
        return [];
    }
}

function storeSavedPalettes(palettes) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(palettes));
        return true;
    } catch (error) {
        return false;
    }
}

function renderSavedPalettes() {
    const palettes = loadSavedPalettes();
    savedList.innerHTML = '';
    savedEmpty.hidden = palettes.length > 0;

    for (const palette of palettes) {
        const item = document.createElement('li');

        // Botón que carga la paleta (muestra una franja con sus colores)
        const loadButton = document.createElement('button');
        loadButton.type = 'button';
        loadButton.className = 'saved-load';
        loadButton.setAttribute('aria-label', `Cargar paleta de ${palette.colors.length} colores`);
        for (const color of palette.colors) {
            const stripe = document.createElement('span');
            stripe.style.backgroundColor = rgbToHex(hslToRgb(color.h, color.s, color.l));
            loadButton.append(stripe);
        }
        loadButton.addEventListener('click', () => loadPalette(palette));

        // Botón que elimina la paleta
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'saved-delete';
        deleteButton.setAttribute('aria-label', 'Eliminar paleta');
        deleteButton.textContent = '×';
        deleteButton.addEventListener('click', () => deletePalette(palette.id));

        item.append(loadButton, deleteButton);
        savedList.append(item);
    }
}

function savePalette() {
    const palettes = loadSavedPalettes();
    palettes.unshift({
        id: Date.now(),
        colors: currentColors.map(({ h, s, l }) => ({ h, s, l }))
    });
    if (palettes.length > MAX_SAVED) {
        palettes.pop();   // guarda como máximo 12, elimina la más antigua
    }

    if (storeSavedPalettes(palettes)) {
        renderSavedPalettes();
        showToast('Paleta guardada');
    } else {
        showToast('No se pudo guardar la paleta');
    }
}

function loadPalette(palette) {
    currentColors = palette.colors.map((color) => ({ ...color, locked: false }));
    document.getElementById(`size-${currentColors.length}`).checked = true;
    renderPalette(currentColors, readSettings().format);
    showToast('Paleta cargada');
}

function deletePalette(id) {
    const palettes = loadSavedPalettes().filter((palette) => palette.id !== id);
    storeSavedPalettes(palettes);
    renderSavedPalettes();
    showToast('Paleta eliminada');
}

// 8. Programa principal y disparadores
function generatePalette() {
    const settings = readSettings();
    const newColors = generateColors(settings.size, settings.style);

    // Los colores bloqueados se mantienen en su posición
    currentColors = newColors.map((color, index) => {
        const previous = currentColors[index];
        if (previous && previous.locked) {
            return previous;
        }
        return { ...color, locked: false };
    });

    renderPalette(currentColors, settings.format);
    return settings.size;
}

// Disparador 1: clic en el botón
generateButton.addEventListener('click', () => {
    const size = generatePalette();
    showToast(`Paleta de ${size} colores generada`);
});

// Disparador 2: cambiar el formato actualiza los códigos sin cambiar los colores
formatRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
        renderPalette(currentColors, readSettings().format, false);
    });
});

// Disparador 3: guardar la paleta
saveButton.addEventListener('click', savePalette);

// Al cargar la página
generatePalette();
renderSavedPalettes();
