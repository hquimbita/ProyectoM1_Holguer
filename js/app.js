// 1. Elementos del DOM
const generateButton = document.getElementById("btn-generate");
const paletteContainer = document.getElementById("palette-container");
const toast = document.getElementById("toast");

// 2. Leer las entradas
function readSettings() {
    const size = Number(document.querySelector('input[name="size"]:checked').value);
    const format = document.querySelector('input[name="format"]:checked').value;
    return { size, format };
}

// 3. Generar los colores
function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min) + min);
}

function generateColors(size) {
    // Antes del for: se calcula una sola vez
    const step = 360 / size;
    const start = randomBetween(0, step);
    const colors = [];

    // Dentro del for: se repite una vez por cada color
    for (let i = 0; i < size; i++) {
        const h = start + i * step;
        const s = randomBetween(55, 90);
        const l = randomBetween(35, 75);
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
function renderPalette(colors, format) {
    // Vaciar el contenedor
    paletteContainer.innerHTML = '';

    for (const color of colors) {
        // Calcular rgb y hex
        const rgb = hslToRgb(color.h, color.s, color.l);
        const hex = rgbToHex(rgb);

        // Crear la tarjeta
        const card = document.createElement('article');
        card.className = 'color-card';

        // Crear el bloque de color y pintarlo
        const swatch = document.createElement('div');
        swatch.className = 'color-swatch';
        swatch.style.backgroundColor = hex;
        swatch.setAttribute('role', 'img');
        swatch.setAttribute('aria-label', `Muestra de color ${hex}`);

        // Crear el párrafo del HEX
        const hexText = document.createElement('p');
        hexText.className = 'color-hex';
        hexText.textContent = hex;

        // Crear el párrafo del código
        const codeText = document.createElement('p');
        codeText.className = 'color-code';
        codeText.textContent = formatCode(color, rgb, format);

        // Armar la tarjeta y meterla en el contenedor
        card.append(swatch, hexText, codeText);
        paletteContainer.append(card);
    }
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

// 7. Programa principal y disparadores
function generatePalette() {
    const settings = readSettings();
    const colors = generateColors(settings.size);
    renderPalette(colors, settings.format);
    return settings.size;
}

// Disparador 1: clic en el botón
generateButton.addEventListener('click', () => {
    const size = generatePalette();
    showToast(`Paleta de ${size} colores generada`);
});

// Disparador 2: al cargar la página
generatePalette();
