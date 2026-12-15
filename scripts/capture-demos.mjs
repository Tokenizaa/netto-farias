import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

export const TARGET_PROJECTS = [
  {
    slug: 'fiatlux',
    name: 'FiatLux — Energia para Todos',
    url: 'https://fiatlux-energia-para-todos.vercel.app/',
    categoryLabel: 'Energia e infraestrutura pública',
  },
  {
    slug: 'juriscore',
    name: 'JurisCore — Plataforma Jurídica Integrada',
    url: 'https://plataforma-paralegal-digital.vercel.app/',
    categoryLabel: 'LegalTech e plataforma jurídica integrada',
  },
  {
    slug: 'adeus-multas',
    name: 'Adeus Multas',
    url: 'https://adeusmultas.defesai.com.br/',
    categoryLabel: 'Inteligência jurídica para trânsito',
  },
  {
    slug: 'defesai-saude',
    name: 'DefesAi Saúde',
    url: 'https://saude.defesai.com.br/',
    categoryLabel: 'Tecnologia para saúde suplementar',
  },
  {
    slug: 'emprestmais',
    name: 'EmprestMais — Lendwell Connect',
    url: 'https://lendwell-connect.vercel.app/',
    categoryLabel: 'FinTech e crédito P2P',
  },
  {
    slug: 'apura-o-chi',
    name: 'Apura o Chi',
    url: 'https://apura-o-chi.vercel.app/',
    categoryLabel: 'Inteligência e monitoramento eleitoral',
  },
  {
    slug: 'zaffari-5x2',
    name: 'Zaffari 5x2',
    url: 'https://zaffari-5x2.vercel.app/',
    categoryLabel: 'Gestão operacional e planejamento de escalas',
  },
  {
    slug: 'stella-tea',
    name: 'Stella — Rede de Apoio TEA',
    url: 'https://rede-de-apoio-tea-three.vercel.app/',
    categoryLabel: 'Comunidade e tecnologia de apoio ao TEA',
  },
  {
    slug: 'adeus-multa-apresentacao',
    name: 'Adeus Multa — Apresentação Executiva',
    url: 'https://apresentacao-sable-delta.vercel.app/',
    categoryLabel: 'Apresentação estratégica e estudo de solução',
  },
  {
    slug: 'all-in-os',
    name: 'All In OS',
    url: 'https://all-in-os-2.vercel.app/',
    categoryLabel: 'Solução digital para operação comercial (identidade a validar)',
  },
  {
    slug: 'allin-so-training',
    name: 'Allin-SO Training',
    url: 'https://treinamento-so-allin.vercel.app/',
    categoryLabel: 'Capacitação e treinamento industrial',
  },
  {
    slug: 'arezzo-grupo-soma',
    name: 'Arezzo & Grupo Soma',
    url: 'https://arezzo-co-grupo-soma.vercel.app/',
    categoryLabel: 'Estudo de caso estratégico empresarial',
  },
  {
    slug: 'personal-24h',
    name: 'Personal 24h — Fit Journey Hub',
    url: 'https://fit-journey-hub-omega.vercel.app/',
    categoryLabel: 'FitnessTech e acompanhamento de treinos',
  },
];

const CAPTURES_DIR = path.resolve(process.cwd(), 'data/captures');
const DEMOS_DIR = path.resolve(process.cwd(), 'public/demos');
const MANIFEST_PATH = path.resolve(process.cwd(), 'data/capture-manifest.json');

fs.mkdirSync(CAPTURES_DIR, { recursive: true });
fs.mkdirSync(DEMOS_DIR, { recursive: true });

const VIEWPORT = { width: 1440, height: 900 };
const CONCURRENCY = 3;

async function dismissObstructingOverlays(page, slug) {
  if (slug === 'allin-so-training') {
    for (const loc of [
      page.getByText(/Pular Tour/i).first(),
      page.locator('[aria-label*="Fechar"], button:has-text("Pular Tour")').first(),
    ]) {
      if (await loc.isVisible().catch(() => false)) {
        await loc.click({ force: true }).catch(() => {});
        await page.waitForTimeout(500);
      }
    }
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(400);
  }
  for (const label of [/Apenas Necessários/i, /Aceitar e Continuar/i, /Aceitar todos/i]) {
    const btn = page.getByRole('button', { name: label }).first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click().catch(() => {});
      await page.waitForTimeout(400);
      break;
    }
  }
}

async function captureSlideSequenceIfInteractive(page, slug) {
  const frames = [];
  if (slug === 'adeus-multa-apresentacao') {
    const labels = ['Abertura', '01 Problema', '02 Solução', '03 Diferencial', '05 Negócio'];
    for (let i = 0; i < labels.length; i++) {
      const btn = page.getByRole('button', { name: new RegExp(labels[i], 'i') }).first();
      if (await btn.isVisible().catch(() => false)) {
        await btn.click().catch(() => {});
        await page.waitForTimeout(600);
      }
      const p = path.join(CAPTURES_DIR, `${slug}-frame-${i}.png`);
      await page.screenshot({ path: p, fullPage: false });
      frames.push(`data/captures/${slug}-frame-${i}.png`);
    }
    // Return to cover
    const coverBtn = page.getByRole('button', { name: /Abertura/i }).first();
    if (await coverBtn.isVisible().catch(() => false)) {
      await coverBtn.click().catch(() => {});
      await page.waitForTimeout(400);
    }
  } else if (slug === 'allin-so-training') {
    // Capture clean opening + 3 real modules
    const f0 = path.join(CAPTURES_DIR, `${slug}-frame-0.png`);
    await page.screenshot({ path: f0, fullPage: false });
    frames.push(`data/captures/${slug}-frame-0.png`);

    const modulePatterns = [/DECK 01/i, /DECK 05/i, /DECK 14/i];
    for (let i = 0; i < modulePatterns.length; i++) {
      const btn = page.locator('button, [role="button"], a').filter({ hasText: modulePatterns[i] }).first();
      if (await btn.isVisible().catch(() => false)) {
        await btn.click().catch(() => {});
        await page.waitForTimeout(700);
        const fi = path.join(CAPTURES_DIR, `${slug}-frame-${i + 1}.png`);
        await page.screenshot({ path: fi, fullPage: false });
        frames.push(`data/captures/${slug}-frame-${i + 1}.png`);
      }
    }
    // Return to Abertura
    const homeBtn = page.locator('button, [role="button"], a').filter({ hasText: /Abertura do Treinamento/i }).first();
    if (await homeBtn.isVisible().catch(() => false)) {
      await homeBtn.click().catch(() => {});
      await page.waitForTimeout(500);
    }
  }
  return frames;
}

async function autoScrollToLoad(page) {
  await page.evaluate(async () => {
    const delay = (ms) => new Promise((r) => setTimeout(r, ms));
    const total = Math.min(document.body.scrollHeight, 16000);
    const step = 450;
    for (let y = 0; y <= total; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await delay(180);
    }
    window.scrollTo({ top: total, behavior: 'instant' });
    await delay(500);

    const imgs = Array.from(document.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
          setTimeout(resolve, 4000);
        });
      })
    );

    window.scrollTo({ top: 0, behavior: 'instant' });
    await delay(700);
  });
}

async function captureOne(browser, item) {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    locale: 'pt-BR',
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();

  const result = {
    slug: item.slug,
    name: item.name,
    url: item.url,
    categoryLabel: item.categoryLabel,
    status: 'pending',
    httpStatus: null,
    finalUrl: null,
    ssoOrAuthBlocked: false,
    title: '',
    metaDescription: '',
    headings: [],
    excerpt: '',
    fullWidth: 0,
    fullHeight: 0,
    viewportWidth: VIEWPORT.width,
    viewportHeight: VIEWPORT.height,
    textLength: 0,
    imageCount: 0,
    posterPath: null,
    fullPngPath: null,
    slideFrames: [],
    webmPath: null,
    mp4Path: null,
    durationSec: 0,
    error: null,
    capturedAt: new Date().toISOString(),
  };

  try {
    const response = await page.goto(item.url, {
      waitUntil: 'domcontentloaded',
      timeout: 35000,
    });
    result.httpStatus = response ? response.status() : null;
    result.finalUrl = page.url();

    if (
      result.finalUrl.includes('vercel.com/sso-api') ||
      result.finalUrl.includes('vercel.com/login')
    ) {
      result.ssoOrAuthBlocked = true;
      result.status = 'sso_protected';
      result.error = 'Site protegido por Vercel SSO.';
      return result;
    }

    await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
    await page.evaluate(() => document.fonts?.ready).catch(() => {});
    await page.waitForTimeout(2000);

    await dismissObstructingOverlays(page, item.slug);
    await autoScrollToLoad(page);
    await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
    await page.waitForTimeout(700);

    result.slideFrames = await captureSlideSequenceIfInteractive(page, item.slug);

    const domMeta = await page.evaluate(() => {
      const title = document.title?.trim() || '';
      const metaDesc =
        document
          .querySelector('meta[name="description"]')
          ?.getAttribute('content')
          ?.trim() || '';
      const headings = Array.from(document.querySelectorAll('h1, h2'))
        .map((el) => el.textContent?.replace(/\s+/g, ' ').trim() || '')
        .filter((t) => t.length > 2)
        .slice(0, 8);
      const bodyText = document.body?.innerText?.replace(/\s+/g, ' ').trim() || '';
      const scrollHeight = Math.max(
        document.body?.scrollHeight || 0,
        document.documentElement?.scrollHeight || 0
      );
      const imageCount = document.querySelectorAll('img').length;
      return {
        title,
        metaDesc,
        headings,
        excerpt: bodyText.slice(0, 700),
        textLength: bodyText.length,
        scrollHeight,
        imageCount,
      };
    });

    result.title = domMeta.title;
    result.metaDescription = domMeta.metaDesc;
    result.headings = domMeta.headings;
    result.excerpt = domMeta.excerpt;
    result.textLength = domMeta.textLength;
    result.imageCount = domMeta.imageCount;

    const lowerText = domMeta.excerpt.toLowerCase();
    const looksLikeError =
      domMeta.textLength < 40 ||
      lowerText.includes('404: this page could not be found') ||
      lowerText.includes('application error: a client-side exception');

    const posterRawPath = path.join(CAPTURES_DIR, `${item.slug}-poster-raw.png`);
    const fullPngPath = path.join(CAPTURES_DIR, `${item.slug}-full.png`);

    await page.screenshot({ path: posterRawPath, fullPage: false });
    await page.screenshot({ path: fullPngPath, fullPage: true });

    const probeOut = execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-select_streams',
        'v:0',
        '-show_entries',
        'stream=width,height',
        '-of',
        'csv=s=x:p=0',
        fullPngPath,
      ],
      { encoding: 'utf8' }
    ).trim();
    const [wStr, hStr] = probeOut.split('x');
    result.fullWidth = Number(wStr) || VIEWPORT.width;
    result.fullHeight = Number(hStr) || VIEWPORT.height;
    result.fullPngPath = `data/captures/${item.slug}-full.png`;

    const posterOut = path.join(DEMOS_DIR, `${item.slug}-poster.jpg`);
    execFileSync('ffmpeg', [
      '-y',
      '-i',
      posterRawPath,
      '-vf',
      'scale=1280:800:flags=lanczos',
      '-q:v',
      '3',
      posterOut,
    ]);
    fs.unlinkSync(posterRawPath);
    result.posterPath = `/demos/${item.slug}-poster.jpg`;

    result.status = looksLikeError ? 'capture_warning' : 'captured';
    console.log(
      `[CAPTURE OK] ${item.slug} (${result.httpStatus}) -> ${result.fullWidth}x${result.fullHeight} | slides=${result.slideFrames.length}`
    );
    return result;
  } catch (err) {
    result.status = 'failed';
    result.error = err instanceof Error ? err.message : String(err);
    console.error(`[CAPTURE FAIL] ${item.slug}:`, result.error);
    return result;
  } finally {
    await context.close();
  }
}

function encodeDualFormat(inputArgs, filterComplexOrVf, isFilterComplex, totalDuration, entry) {
  const webmAbs = path.join(DEMOS_DIR, `${entry.slug}.webm`);
  const mp4Abs = path.join(DEMOS_DIR, `${entry.slug}.mp4`);
  const vfFlag = isFilterComplex ? '-filter_complex' : '-vf';

  execFileSync(
    'ffmpeg',
    [
      '-y',
      ...inputArgs,
      vfFlag,
      filterComplexOrVf,
      ...(isFilterComplex ? ['-map', '[v]'] : []),
      '-t',
      String(totalDuration),
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '25',
      '-movflags',
      '+faststart',
      '-an',
      mp4Abs,
    ],
    { stdio: 'pipe' }
  );

  execFileSync(
    'ffmpeg',
    [
      '-y',
      ...inputArgs,
      vfFlag,
      filterComplexOrVf,
      ...(isFilterComplex ? ['-map', '[v]'] : []),
      '-t',
      String(totalDuration),
      '-c:v',
      'libvpx-vp9',
      '-b:v',
      '0',
      '-crf',
      '34',
      '-deadline',
      'realtime',
      '-cpu-used',
      '5',
      '-row-mt',
      '1',
      '-an',
      webmAbs,
    ],
    { stdio: 'pipe' }
  );

  entry.mp4Path = `/demos/${entry.slug}.mp4`;
  entry.webmPath = `/demos/${entry.slug}.webm`;
  entry.durationSec = totalDuration;

  const webmKb = Math.round(fs.statSync(webmAbs).size / 1024);
  const mp4Kb = Math.round(fs.statSync(mp4Abs).size / 1024);
  console.log(
    `[VIDEO OK] ${entry.slug} -> ${totalDuration}s | webm=${webmKb}KB | mp4=${mp4Kb}KB`
  );
}

async function generateVideosForCapture(entry) {
  if (!entry.fullPngPath) return entry;
  const fullPngAbs = path.resolve(process.cwd(), entry.fullPngPath);
  if (!fs.existsSync(fullPngAbs)) return entry;

  const targetW = 1280;
  const targetH = 800;

  // Interactive slide-based SPAs (e.g. presentation decks / module platforms)
  const slideAbsList = (entry.slideFrames || [])
    .map((p) => path.resolve(process.cwd(), p))
    .filter((p) => fs.existsSync(p));

  if (slideAbsList.length >= 2) {
    const perSlide = 3.2;
    const fadeDur = 0.45;
    const inputArgs = [];
    for (const sPath of slideAbsList) {
      inputArgs.push('-loop', '1', '-t', String(perSlide), '-i', sPath);
    }
    const n = slideAbsList.length;
    const filterParts = [];
    for (let i = 0; i < n; i++) {
      filterParts.push(
        `[${i}:v]scale=${targetW}:${targetH}:flags=lanczos,fps=30,format=yuv420p,setpts=PTS-STARTPTS[s${i}]`
      );
    }
    let lastLabel = 's0';
    for (let i = 1; i < n; i++) {
      const offset = Number((i * (perSlide - fadeDur)).toFixed(2));
      const outLabel = i === n - 1 ? 'v' : `x${i}`;
      filterParts.push(
        `[${lastLabel}][s${i}]xfade=transition=fade:duration=${fadeDur}:offset=${offset}[${outLabel}]`
      );
      lastLabel = outLabel;
    }
    const totalDuration = Number((n * perSlide - (n - 1) * fadeDur).toFixed(2));
    encodeDualFormat(inputArgs, filterParts.join(';'), true, totalDuration, entry);
    return entry;
  }

  // Tall full-page websites: smooth eased vertical scroll from header to footer
  let scaledH = Math.round((entry.fullHeight * targetW) / entry.fullWidth);
  if (scaledH % 2 !== 0) scaledH += 1;
  const effectiveScaledH = Math.max(targetH, Math.min(scaledH, 12000));
  const maxY = Math.max(0, effectiveScaledH - targetH);

  if (maxY > 40) {
    const scrollSec = Number(Math.min(17.0, Math.max(9.0, maxY / 380)).toFixed(2));
    const pauseStart = 1.5;
    const pauseEnd = 1.5;
    const totalDuration = Number((pauseStart + scrollSec + pauseEnd).toFixed(2));
    const cropFilter = `scale=${targetW}:${effectiveScaledH}:flags=lanczos,crop=${targetW}:${targetH}:0:'round(max(0,min(${maxY},${maxY}*(0.5-0.5*cos(PI*clip((t-${pauseStart})/${scrollSec},0,1))))))',format=yuv420p`;

    encodeDualFormat(
      ['-loop', '1', '-framerate', '30', '-i', fullPngAbs],
      cropFilter,
      false,
      totalDuration,
      entry
    );
    return entry;
  }

  // Single-viewport landing page (e.g. Stella): gentle smooth pan across the 1440px composition
  const panW = 1440;
  const panH = 900;
  const maxX = panW - targetW; // 160
  const maxPanY = panH - targetH; // 100
  const panSec = 9.0;
  const totalDuration = 12.0;
  const cropFilter = `scale=${panW}:${panH}:flags=lanczos,crop=${targetW}:${targetH}:'round(max(0,min(${maxX},${maxX}*(0.5-0.5*cos(PI*clip((t-1.5)/${panSec},0,1))))))':'round(max(0,min(${maxPanY},${maxPanY}*(0.5-0.5*cos(PI*clip((t-1.5)/${panSec},0,1))))))',format=yuv420p`;

  encodeDualFormat(
    ['-loop', '1', '-framerate', '30', '-i', fullPngAbs],
    cropFilter,
    false,
    totalDuration,
    entry
  );
  return entry;
}

async function runPool(items, limit, worker) {
  const results = new Array(items.length);
  let nextIdx = 0;

  async function runWorker() {
    while (true) {
      const i = nextIdx++;
      if (i >= items.length) break;
      results[i] = await worker(items[i], i);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => runWorker())
  );
  return results;
}

async function main() {
  const mode = process.argv[2] || 'all';
  const onlySlugs = process.argv.slice(3);

  let manifest = fs.existsSync(MANIFEST_PATH)
    ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
    : [];

  if (mode !== 'videos-only') {
    const targets =
      onlySlugs.length > 0
        ? TARGET_PROJECTS.filter((p) => onlySlugs.includes(p.slug))
        : TARGET_PROJECTS;

    const browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });
    try {
      const captured = await runPool(targets, CONCURRENCY, (item) =>
        captureOne(browser, item)
      );
      if (onlySlugs.length > 0 && manifest.length > 0) {
        const bySlug = new Map(captured.map((c) => [c.slug, c]));
        manifest = TARGET_PROJECTS.map(
          (p) => bySlug.get(p.slug) || manifest.find((m) => m.slug === p.slug)
        ).filter(Boolean);
      } else {
        manifest = captured;
      }
      fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
    } finally {
      await browser.close();
    }
  }

  if (mode !== 'capture-only') {
    const videoTargets =
      onlySlugs.length > 0
        ? manifest.filter((m) => onlySlugs.includes(m.slug))
        : manifest;
    console.log('Generating animated demos (MP4 + WebM) for', videoTargets.length, 'projects...');
    const updatedSubset = await runPool(videoTargets, 1, (entry) =>
      generateVideosForCapture(entry)
    );
    const bySlug = new Map(updatedSubset.map((u) => [u.slug, u]));
    const updated = manifest.map((m) => bySlug.get(m.slug) || m);
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(updated, null, 2));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
