// Regenerate the experience GIFs and reduced-motion stills from the same
// drawing functions as the player. Offline only: Chrome, playwright-core,
// esbuild and ffmpeg are needed here, never in production.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const { spawnSync } = require('node:child_process');

const offsets = {
  microsoft: .155, remmie: .05, 'bmc-helix': .32, bmc: .64,
  'rbc-data-scientist': .48, 'rbc-data-engineer': .06,
};

async function render(page, slug) {
  const frames = await page.evaluate(({ slug, offset }) => {
    const ctx = document.querySelector('canvas').getContext('2d');
    return Array.from({ length: 120 }, (_, i) => {
      Art.drawStudy(ctx, slug, (offset + i / 120) % 1, true);
      return ctx.canvas.toDataURL().split(',')[1];
    });
  }, { slug, offset: offsets[slug] });

  const input = Buffer.concat(frames.map(frame => Buffer.from(frame, 'base64')));
  const dest = 'public/images/studies/' + slug;
  const palette = '[0:v]split[a][b];[a]palettegen=max_colors=110[p];[b][p]paletteuse=dither=none:diff_mode=rectangle';
  const result = spawnSync(process.env.FFMPEG || 'ffmpeg', [
    '-loglevel', 'error', '-y', '-framerate', '20', '-f', 'image2pipe', '-vcodec', 'png', '-i', '-',
    '-filter_complex', palette, '-loop', '0', dest + '.gif',
    '-map', '0:v', '-frames:v', '1', '-q:v', '2', dest + '.jpg',
  ], { input });
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error(result.stderr.toString());
  console.log('Rendered', slug);
}

async function main() {
  const bundle = buildSync({
    entryPoints: ['src/lib/work-art.ts'], bundle: true, globalName: 'Art', write: false,
  });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent('<canvas width="432" height="288"></canvas>');
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    for (const slug of await page.evaluate(() => Object.keys(Art.scenes))) await render(page, slug);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
