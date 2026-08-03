const sharp = require("sharp");
const path = require("path");

const svgPath = path.join(__dirname, "icon.svg");
const outDir = path.join(__dirname, "..", "public", "icons");

const sizes = [
  { name: "icon-192.png", size: 192 },
  { name: "icon-512.png", size: 512 },
  { name: "icon-maskable-512.png", size: 512, padding: true },
  { name: "apple-touch-icon.png", size: 180 },
];

async function main() {
  const fs = require("fs");
  fs.mkdirSync(outDir, { recursive: true });

  for (const { name, size, padding } of sizes) {
    const density = padding ? Math.round(size * 0.8) : size;
    let img = sharp(svgPath, { density: 384 }).resize(density, density);
    if (padding) {
      // Maskable icons must be fully opaque edge-to-edge: extend adds the
      // safe-zone margin, and flatten fills the source icon's own rounded
      // transparent corners so no gaps show through the OS's mask shape.
      const pad = Math.round((size - density) / 2);
      img = img
        .extend({ top: pad, bottom: pad, left: pad, right: pad, background: "#171717" })
        .flatten({ background: "#171717" });
    }
    await img.png().toFile(path.join(outDir, name));
    console.log("wrote", name);
  }

  await sharp(svgPath, { density: 384 })
    .resize(32, 32)
    .png()
    .toFile(path.join(__dirname, "..", "public", "favicon.png"));
  console.log("wrote favicon.png");
}

main();
