import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { geoEquirectangular, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import { PNG } from "pngjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

const WIDTH = 1024;
const HEIGHT = 512;

const atlasPath = resolve(root, "node_modules/world-atlas/land-110m.json");
const topo = JSON.parse(readFileSync(atlasPath, "utf8"));
const land = feature(topo, topo.objects.land);

const projection = geoEquirectangular().fitSize([WIDTH, HEIGHT], { type: "Sphere" });
const png = new PNG({ width: WIDTH, height: HEIGHT });

// Rasterize via point-in-polygon / geoContains or d3-geo path;
// using a clean scanline check with d3-geo's geoContains is exact and dependency-free.
import { geoContains } from "d3-geo";

for (let y = 0; y < HEIGHT; y++) {
  const lat = 90 - ((y + 0.5) / HEIGHT) * 180;
  for (let x = 0; x < WIDTH; x++) {
    const lon = ((x + 0.5) / WIDTH) * 360 - 180;
    const isLand = geoContains(land, [lon, lat]);
    const idx = (WIDTH * y + x) << 2;
    const v = isLand ? 255 : 0;
    png.data[idx] = v;
    png.data[idx + 1] = v;
    png.data[idx + 2] = v;
    png.data[idx + 3] = 255;
  }
}

const outPath = resolve(root, "public/data/land-mask-1024x512.png");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, PNG.sync.write(png));
console.log(`Wrote ${outPath} (${WIDTH}x${HEIGHT})`);
