import sharp from "sharp";
import { readdirSync, unlinkSync } from "fs";
import { join, parse } from "path";

const publicDir = join(process.cwd(), "public");
const MAX_WIDTH = 800;
const QUALITY = 70;

let ok = 0;
let fail = 0;

const files = readdirSync(publicDir).filter(
  (f) => /\.(jpe?g|png)$/i.test(f) && !f.endsWith(".webp"),
);

for (const file of files) {
  const input = join(publicDir, file);
  const { name } = parse(file);
  const output = join(publicDir, `${name}.webp`);

  try {
    const metadata = await sharp(input).metadata();
    const width = Math.min(metadata.width ?? MAX_WIDTH, MAX_WIDTH);

    await sharp(input)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(output);

    // Eliminar el original JPG/PNG después de generar WebP
    try { unlinkSync(input); } catch { console.warn(`  ⚠ No se pudo eliminar ${file}, podría estar en uso`); }

    console.log(`✓ ${file} → ${name}.webp (${width}px, calidad ${QUALITY})`);
    ok++;
  } catch (err) {
    console.error(`✗ ${file}: ${err.message}`);
    fail++;
  }
}

console.log(`\n✅ ${ok} convertidas, ${fail} fallos`);
