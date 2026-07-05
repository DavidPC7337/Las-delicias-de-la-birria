import sharp from "sharp";
import { readdirSync } from "fs";
import { join, parse } from "path";

const publicDir = join(process.cwd(), "public");
const files = readdirSync(publicDir).filter(
  (f) => /\.(jpe?g|png)$/i.test(f) && !f.endsWith(".webp"),
);

for (const file of files) {
  const input = join(publicDir, file);
  const { name } = parse(file);
  const output = join(publicDir, `${name}.webp`);
  await sharp(input).webp({ quality: 80 }).toFile(output);
  console.log(`✓ ${file} → ${name}.webp`);
}

console.log(`\n✅ Convertidas ${files.length} imágenes a WebP`);
