// Builds grid thumbnails (webp) for the Work gallery and records each
// original's pixel size, so tiles reserve their space before loading.
//   node scripts/build-thumbs.mjs      (re-run after adding/replacing photos)
import { readdir, mkdir, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import sharp from 'sharp';

const ROOT = 'public/images/work';
const OUT = join(ROOT, 'thumbs');
// Full-width panoramas and the 3-up feature block need more pixels than a grid column.
const widthFor = p => p.includes('schools/slide3/') ? 1600 : p.includes('schools/slide4/') ? 960 : 640;

const dims = {};
for (const dir of ['photography', 'social']) {
  for (const f of await readdir(join(ROOT, dir), { recursive: true })) {
    if (!f.endsWith('.jpg')) continue;
    const rel = `${dir}/${f}`;
    const img = sharp(join(ROOT, rel)).rotate();
    const out = join(OUT, rel.replace(/\.jpg$/, '.webp'));
    await mkdir(dirname(out), { recursive: true });
    const info = await img.resize({ width: widthFor(rel), withoutEnlargement: true }).webp({ quality: 72 }).toFile(out);
    // Thumb keeps the original's aspect, which is all the layout needs.
    dims[`/images/work/${rel}`] = { w: info.width, h: info.height };
  }
}
await writeFile('src/data/work-image-dims.json', JSON.stringify(Object.fromEntries(Object.entries(dims).sort())).replace(/\},/g, '},\n') + '\n');
console.log(`${Object.keys(dims).length} thumbnails → ${OUT}`);
