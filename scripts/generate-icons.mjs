// Generates PWA icons from the logo mark. Run: node scripts/generate-icons.mjs
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const mark = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="${pad ? 0 : 9}" fill="#5b35e0"/>
  <g transform="translate(16 16) scale(${pad ? 0.72 : 1}) translate(-16 -16)">
    <path d="M9 19a7 7 0 0 1 12.5-4.3" stroke="#a2ecdd" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M23 13a7 7 0 0 1-12.5 4.3" stroke="#ffd9a5" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <circle cx="21.6" cy="14.6" r="1.9" fill="#a2ecdd"/>
    <circle cx="10.4" cy="17.4" r="1.9" fill="#ffd9a5"/>
  </g>
</svg>`;

writeFileSync("src/app/icon.svg", mark(false));
for (const size of [192, 512]) {
  await sharp(Buffer.from(mark(false))).resize(size, size).png().toFile(`public/icon-${size}.png`);
  await sharp(Buffer.from(mark(true))).resize(size, size).png().toFile(`public/icon-maskable-${size}.png`);
}
await sharp(Buffer.from(mark(true))).resize(180, 180).png().toFile("src/app/apple-icon.png");
console.log("icons written");
