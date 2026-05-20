import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'assets', 'images');
mkdirSync(OUT, { recursive: true });

// Bold geometric "S" — single closed path tracing the letter perimeter.
const LETTER_PATH = `
  M 140 140
  L 884 140
  L 884 587
  L 289 587
  L 289 736
  L 884 736
  L 884 884
  L 140 884
  L 140 438
  L 735 438
  L 735 289
  L 140 289
  Z
`;

const SVG_FULL = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF3D8A"/>
      <stop offset="55%" stop-color="#B14CA8"/>
      <stop offset="100%" stop-color="#B36BFF"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <rect width="1024" height="1024" fill="url(#glow)"/>
  <path d="${LETTER_PATH}" fill="#FFFFFF" fill-rule="evenodd"/>
</svg>
`;

// Adaptive icon foreground: A scaled to ~70% so it fits the safe zone.
// Scaling around the center (512, 512): translate by (1 - 0.72) * 512 = 143.36
const ADAPTIVE_FG_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <g transform="translate(143, 143) scale(0.72)">
    <path d="${LETTER_PATH}" fill="#FFFFFF" fill-rule="evenodd"/>
  </g>
</svg>
`;

const MONOCHROME_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <g transform="translate(143, 143) scale(0.72)">
    <path d="${LETTER_PATH}" fill="#000000" fill-rule="evenodd"/>
  </g>
</svg>
`;

async function render(svg, size, file) {
  const buf = Buffer.from(svg);
  await sharp(buf, { density: 500 })
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, file));
  console.log(`  → ${file} (${size}x${size})`);
}

console.log('Rendering icon variants:');
await render(SVG_FULL, 1024, 'icon.png');
await render(SVG_FULL, 1024, 'splash-icon.png');
await render(SVG_FULL, 256, 'favicon.png');
await render(ADAPTIVE_FG_SVG, 1024, 'android-icon-foreground.png');
await render(MONOCHROME_SVG, 1024, 'android-icon-monochrome.png');
console.log('Done.');
