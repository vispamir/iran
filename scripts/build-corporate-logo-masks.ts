import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { readCorporateFamilies, readTechnologyEntries } from '../src/data/technology/read-atlas';

// Preserve the published mark's outline; only the display colour changes.
// Transparent originals retain their alpha. Opaque images lose their corner
// background colour before becoming a reusable, single-colour mask.
async function main() {
  const families = await readCorporateFamilies(await readTechnologyEntries());
  const rows = families.flatMap(group => [group, ...group.members]);
  const paths = [...new Set(families.flatMap(group => [group, ...group.members]).flatMap(row => row.logo ? [row.logo] : []))].sort();
  const directory = '/images/technology/logos/monochrome';
  await mkdir(`public${directory}`, { recursive: true });
  const manifest: Record<string, string> = {};
  for (const source of paths) {
    const { data, info } = await sharp(await readFile(`public${source}`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const corners = [0, info.width - 1, (info.height - 1) * info.width, info.width * info.height - 1].map(p => [...data.subarray(p * 4, p * 4 + 4)]);
    const background = corners.reduce((a, c) => a.map((v, i) => v + c[i] / 4), [0, 0, 0, 0]);
    // A transparent corner means the original already carries its silhouette.
    const opaque = corners.every(c => c[3] > 245);
    const whiteMark = rows.some(row => row.logo === source && row.logoBackground === 'dark');
    const output = Buffer.alloc(data.length);
    for (let i = 0; i < data.length; i += 4) {
      const distance = Math.max(...[0, 1, 2].map(c => Math.abs(data[i + c] - background[c])));
      const nearWhite = Math.min(data[i], data[i + 1], data[i + 2]);
      let coverage = opaque ? Math.min(1, Math.max(0, (distance - 12) / 48))
        : whiteMark ? 1 : Math.min(1, Math.max(0, (250 - nearWhite) / 30));
      // App icons include a coloured tile; isolate the actual emblem rather
      // than turning the whole tile into a solid block.
      if (source.endsWith('/balad-corporate.webp')) {
        coverage = data[i] > 140 && data[i + 1] > 55 && data[i + 2] < 150 ? 1 : 0;
      }
      if (source.endsWith('/pinvest-corporate.webp')) {
        coverage = data[i + 1] > 100 && data[i + 1] > data[i] * 1.5 ? 1 : 0;
      }
      if (source.endsWith('/firouzehfinancialgroup-verified.webp')) {
        coverage = Math.min(1, Math.max(0, (nearWhite - 180) / 55));
      }
      output[i] = output[i + 1] = output[i + 2] = 255;
      output[i + 3] = Math.round(data[i + 3] * coverage);
    }
    const path = `${directory}/${createHash('sha256').update(source).digest('hex').slice(0, 16)}.webp`;
    await sharp(output, { raw: info }).webp({ lossless: true }).toFile(`public${path}`);
    manifest[source] = path;
  }
  await writeFile('src/data/technology/corporate-logo-masks.json', JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Generated ${paths.length} monochrome logo masks.`);
}
main();
