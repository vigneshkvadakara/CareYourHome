/* eslint-env node */

/**
 * Generates the Care Your Home app icons for iOS and Android from the shared
 * logo geometry in src/assets/brand/logo.json.
 *
 *   npm run icons
 *
 * iOS:     single 1024px icon + iOS 18 dark and tinted variants (Xcode derives all sizes).
 * Android: adaptive icon (vector foreground + brand background + Android 13 monochrome
 *          layer), PNG fallbacks for API 24–25, and a 512px Play Store icon.
 */
const { Resvg } = require('@resvg/resvg-js');
const { mkdirSync, writeFileSync } = require('node:fs');
const { dirname, join } = require('node:path');
const { crc32, deflateSync } = require('node:zlib');

const root = join(__dirname, '..');
const logo = require('../src/assets/brand/logo.json');

const GREEN = '#2E9E4F';
const GREEN_DARK_MODE = '#3CB862';
const AMBER = '#FFB020';
const WHITE = '#FFFFFF';

/** The house spans x 6.4–57.6 of the 64-unit logo, so its width is 51.2 units. */
const HOUSE_WIDTH = 51.2;
const CENTER = logo.viewBox / 2;

/** Logo placed so the house is `fraction` of `size` wide, nudged up slightly for optical balance. */
function logoGroup(size, fraction, houseFill, heartFill) {
  const scale = (size * fraction) / HOUSE_WIDTH;
  const tx = size / 2 - CENTER * scale;
  const ty = size / 2 - CENTER * scale - size * 0.012;
  return `<g transform="translate(${tx} ${ty}) scale(${scale})">
    <path d="${logo.house}" fill="${houseFill}"/>
    <path d="${logo.heart}" fill="${heartFill}"/>
  </g>`;
}

const svg = (size, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`;

/** Full-bleed square: the OS (iOS, Play Store) applies its own corner mask. */
const fullBleed = size =>
  svg(size, `<rect width="${size}" height="${size}" fill="${GREEN}"/>${logoGroup(size, 0.56, WHITE, AMBER)}`);

/** Pre-Oreo launchers show the PNG as-is, so it carries its own shape and margin. */
const legacySquare = size => {
  const inset = size * 0.04;
  const side = size - inset * 2;
  return svg(
    size,
    `<rect x="${inset}" y="${inset}" width="${side}" height="${side}" rx="${side * 0.22}" fill="${GREEN}"/>${logoGroup(size, 0.5, WHITE, AMBER)}`,
  );
};

const legacyRound = size =>
  svg(
    size,
    `<circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.46}" fill="${GREEN}"/>${logoGroup(size, 0.48, WHITE, AMBER)}`,
  );

/** iOS 18 dark icon: glyph on transparent; the system supplies the dark backdrop. */
const iosDark = size => svg(size, logoGroup(size, 0.56, GREEN_DARK_MODE, AMBER));

/** iOS 18 tinted icon: grayscale glyph the system recolours; the heart stays a darker tone. */
const iosTinted = size => svg(size, logoGroup(size, 0.56, WHITE, '#7A7A7A'));

/** Minimal PNG encoder so opaque icons are written without an alpha channel (App Store requirement). */
function encodePng(width, height, rgba, keepAlpha) {
  const channels = keepAlpha ? 4 : 3;
  const raw = Buffer.alloc((width * channels + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * channels + 1);
    raw[row] = 0; // filter: none
    for (let x = 0; x < width; x++) {
      const src = (y * width + x) * 4;
      const dst = row + 1 + x * channels;
      raw[dst] = rgba[src];
      raw[dst + 1] = rgba[src + 1];
      raw[dst + 2] = rgba[src + 2];
      if (keepAlpha) {
        raw[dst + 3] = rgba[src + 3];
      }
    }
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body)); // zlib.crc32 is already unsigned
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = keepAlpha ? 6 : 2; // RGBA : RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function writePng(relPath, svgSource, { alpha }) {
  const image = new Resvg(svgSource).render();
  const out = join(root, relPath);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, encodePng(image.width, image.height, image.pixels, alpha));
  console.log(`  ${relPath}`);
}

function writeText(relPath, text) {
  const out = join(root, relPath);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, text);
  console.log(`  ${relPath}`);
}

// ---------------------------------------------------------------- iOS
console.log('iOS');
const appIconSet = 'ios/careyourhome/Images.xcassets/AppIcon.appiconset';
writePng(`${appIconSet}/AppIcon-1024.png`, fullBleed(1024), { alpha: false });
writePng(`${appIconSet}/AppIcon-1024-dark.png`, iosDark(1024), { alpha: true });
writePng(`${appIconSet}/AppIcon-1024-tinted.png`, iosTinted(1024), { alpha: true });
const iosEntry = (filename, appearance) => ({
  ...(appearance ? { appearances: [{ appearance: 'luminosity', value: appearance }] } : {}),
  filename,
  idiom: 'universal',
  platform: 'ios',
  size: '1024x1024',
});
writeText(
  `${appIconSet}/Contents.json`,
  `${JSON.stringify(
    {
      images: [
        iosEntry('AppIcon-1024.png'),
        iosEntry('AppIcon-1024-dark.png', 'dark'),
        iosEntry('AppIcon-1024-tinted.png', 'tinted'),
      ],
      info: { author: 'xcode', version: 1 },
    },
    null,
    2,
  )}\n`,
);

// ------------------------------------------------------------ Android
console.log('Android');
const res = 'android/app/src/main/res';
const densities = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
for (const [density, size] of Object.entries(densities)) {
  writePng(`${res}/mipmap-${density}/ic_launcher.png`, legacySquare(size), { alpha: true });
  writePng(`${res}/mipmap-${density}/ic_launcher_round.png`, legacyRound(size), { alpha: true });
}
writePng('android/app/src/main/ic_launcher-playstore.png', fullBleed(512), { alpha: false });

// Adaptive icon: 108dp canvas, launcher masks show the centre 72dp and keep a 66dp safe zone.
const ADAPTIVE = 108;
const adaptiveScale = (ADAPTIVE * 0.4) / HOUSE_WIDTH;
const adaptiveOffset = ADAPTIVE / 2 - CENTER * adaptiveScale;
const vectorDrawable = paths => `<?xml version="1.0" encoding="utf-8"?>
<!-- Generated by scripts/generate-icons.js. Do not edit by hand. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="${ADAPTIVE}dp"
    android:height="${ADAPTIVE}dp"
    android:viewportWidth="${ADAPTIVE}"
    android:viewportHeight="${ADAPTIVE}">
    <group
        android:translateX="${adaptiveOffset.toFixed(3)}"
        android:translateY="${(adaptiveOffset - ADAPTIVE * 0.012).toFixed(3)}"
        android:scaleX="${adaptiveScale.toFixed(4)}"
        android:scaleY="${adaptiveScale.toFixed(4)}">
${paths}
    </group>
</vector>
`;
writeText(
  `${res}/drawable/ic_launcher_foreground.xml`,
  vectorDrawable(`        <path android:fillColor="${WHITE}" android:pathData="${logo.house}" />
        <path android:fillColor="${AMBER}" android:pathData="${logo.heart}" />`),
);
// Android 13+ themed icons: one colour, with the heart cut out of the house.
writeText(
  `${res}/drawable/ic_launcher_monochrome.xml`,
  vectorDrawable(`        <path
            android:fillColor="#FFFFFF"
            android:fillType="evenOdd"
            android:pathData="${logo.house} ${logo.heart}" />`),
);
writeText(
  `${res}/values/ic_launcher_background.xml`,
  `<?xml version="1.0" encoding="utf-8"?>
<!-- Generated by scripts/generate-icons.js. -->
<resources>
    <color name="ic_launcher_background">${GREEN}</color>
</resources>
`,
);
const adaptiveIcon = `<?xml version="1.0" encoding="utf-8"?>
<!-- Generated by scripts/generate-icons.js. -->
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />
</adaptive-icon>
`;
writeText(`${res}/mipmap-anydpi-v26/ic_launcher.xml`, adaptiveIcon);
writeText(`${res}/mipmap-anydpi-v26/ic_launcher_round.xml`, adaptiveIcon);
