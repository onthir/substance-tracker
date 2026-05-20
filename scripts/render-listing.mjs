import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'listing');
mkdirSync(OUT, { recursive: true });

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

const FEATURE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 500" width="1024" height="500">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF3D8A"/>
      <stop offset="55%" stop-color="#B14CA8"/>
      <stop offset="100%" stop-color="#7B4CFF"/>
    </linearGradient>
    <radialGradient id="glow1" cx="20%" cy="30%" r="60%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="80%" cy="80%" r="50%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#bg)"/>
  <rect width="1024" height="500" fill="url(#glow1)"/>
  <rect width="1024" height="500" fill="url(#glow2)"/>

  <!-- Decorative dots scattered for texture -->
  <g fill="#FFFFFF" opacity="0.22">
    <circle cx="120" cy="120" r="4"/>
    <circle cx="220" cy="80" r="3"/>
    <circle cx="180" cy="380" r="3"/>
    <circle cx="90" cy="440" r="4"/>
    <circle cx="60" cy="260" r="2"/>
    <circle cx="280" cy="220" r="2"/>
    <circle cx="350" cy="410" r="3"/>
    <circle cx="940" cy="160" r="3"/>
    <circle cx="970" cy="310" r="4"/>
    <circle cx="900" cy="430" r="2"/>
    <circle cx="820" cy="80" r="3"/>
  </g>

  <!-- Decorative thin lines -->
  <g stroke="#FFFFFF" stroke-width="2" opacity="0.18">
    <line x1="0" y1="450" x2="280" y2="450"/>
    <line x1="780" y1="50" x2="1024" y2="50"/>
  </g>

  <!-- Big S logo positioned right-of-center, vertically centered -->
  <g transform="translate(560, 12) scale(0.46)">
    <path d="${LETTER_PATH}" fill="#FFFFFF"/>
  </g>

  <!-- Smaller faded S for depth (behind, larger, offset) -->
  <g transform="translate(360, -40) scale(0.62)" opacity="0.08">
    <path d="${LETTER_PATH}" fill="#FFFFFF"/>
  </g>
</svg>
`;

async function render(svg, width, height, file) {
  const buf = Buffer.from(svg);
  await sharp(buf, { density: 500 })
    .resize(width, height, { fit: 'fill' })
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, file));
  console.log(`  → ${file} (${width}x${height})`);
}

async function resizeIcon() {
  const src = join(__dirname, '..', 'assets', 'images', 'icon.png');
  await sharp(src)
    .resize(512, 512)
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, 'play-store-icon.png'));
  console.log(`  → play-store-icon.png (512x512)`);
}

console.log('Rendering Play Store listing assets:');
await render(FEATURE_SVG, 1024, 500, 'feature-graphic.png');
await resizeIcon();
console.log('Done.');
