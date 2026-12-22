// End-to-end smoke test against a running build (npm run build && npm run preview).
//
// Usage:
//   PLAYWRIGHT_DIR=/path/to/node_modules/playwright node scripts/qa/smoke.cjs [baseUrl]
// Playwright is not a dependency of this project: point PLAYWRIGHT_DIR to any install.
// baseUrl defaults to the `vite preview` address.
const { chromium } = require(process.env.PLAYWRIGHT_DIR || 'playwright');

const url = process.argv[2] || 'http://localhost:4173/';
let failures = 0;
const check = (condition, message) => {
  if (!condition) failures += 1;
  console.log(condition ? 'OK   ' : 'FAIL ', message);
};
const engineReady = (page) => page.waitForFunction(() => !document.body.innerText.includes('Preparando el motor SQL'));

async function newPage(browser, { block, width = 1440, height = 900, skipIntro = true, reducedMotion = 'reduce' } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion });
  if (skipIntro) await ctx.addInitScript(() => sessionStorage.setItem('aprende-sql:intro', '1'));
  if (block) await ctx.route(block, (route) => route.abort());
  const page = await ctx.newPage();
  page.setDefaultTimeout(40000);
  return { ctx, page };
}

async function typeAndRun(page, sql) {
  const editor = page.locator('.cm-content').first();
  await editor.click();
  await page.keyboard.press('Control+A');
  await page.keyboard.type(sql);
  await page.keyboard.press('Control+Enter');
}

(async () => {
  const browser = await chromium.launch();

  // 1. Theory lab, quiz, exercise validation, progress persistence
  {
    const { ctx, page } = await newPage(browser);
    const consoleErrors = [];
    page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForSelector('h1');
    await engineReady(page);

    await page.getByRole('button', { name: 'Probar' }).first().click();
    await page.waitForSelector('#result-region table');
    check((await page.locator('#result-region tbody tr').count()) === 5, 'theory: "Probar" runs the snippet and shows 5 rows');

    await page.getByRole('tab', { name: /Práctica/ }).click();
    await page.getByLabel(/Diseñar el logo/).check();
    await page.getByRole('button', { name: 'Comprobar respuesta' }).click();
    check(await page.getByText('Todavía no. Releé').isVisible(), 'quiz: a wrong answer is rejected');
    await page.getByLabel(/Consultar y modificar/).check();
    await page.getByRole('button', { name: 'Comprobar respuesta' }).click();
    await page.getByText('Correcto').first().waitFor();
    check(true, 'quiz: the right answer is accepted and the exercise stays in place');

    await page.getByRole('button', { name: /Ejercicio siguiente/ }).click();
    await page.getByRole('button', { name: /Ejercicio siguiente/ }).click();
    await page.getByRole('button', { name: /Ejercicio siguiente/ }).click();
    await page.getByRole('heading', { name: 'Mirá todos los clientes' }).waitFor();
    await typeAndRun(page, 'SELECT CompanyName FROM Customers');
    await page.getByText('Todavía no coincide').waitFor();
    check(true, 'exercise: wrong column count is explained, not accepted');
    await page.locator('.cm-content').first().click();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('select * from customers;');
    await page.keyboard.press('Control+Enter');
    await page.getByText('Correcto: Tu resultado coincide').waitFor();
    check(true, 'exercise: a different but equivalent query (lowercase) is validated by result');

    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('h1');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('aprende-sql:v1')).state.completed);
    check(Object.keys(saved).includes('b-p-01') && Object.keys(saved).includes('b-p-04'), 'progress: solved exercises survive a reload');
    check(consoleErrors.length === 0, `console: no errors${consoleErrors.length ? ' -> ' + consoleErrors[0] : ''}`);
    await ctx.close();
  }

  // 2. CDN down: the bundled .wasm copy takes over
  {
    const { ctx, page } = await newPage(browser, { block: '**/cdn.jsdelivr.net/**' });
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForSelector('h1');
    await engineReady(page);
    await page.getByRole('button', { name: 'Probar' }).first().click();
    await page.waitForSelector('#result-region table');
    check(true, 'engine: with the CDN blocked, the local .wasm copy runs queries');
    await ctx.close();
  }

  // 3. Runaway query is cancelled and the lab keeps working
  {
    const { ctx, page } = await newPage(browser);
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForSelector('h1');
    await engineReady(page);
    await typeAndRun(page, 'WITH RECURSIVE r(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM r) SELECT COUNT(*) FROM r;');
    await page.getByText('La consulta tardó demasiado y se canceló.').waitFor({ timeout: 20000 });
    check(true, 'engine: an infinite query is cancelled by the timeout');
    await typeAndRun(page, 'SELECT COUNT(*) AS n FROM Customers;');
    await page.waitForSelector('#result-region table');
    check((await page.locator('#result-region tbody td').nth(1).innerText()) === '30', 'engine: the lab still works after a cancelled query');
    await ctx.close();
  }

  // 4. Engine impossible to load: clear error, readable theory
  {
    const { ctx, page } = await newPage(browser, { block: '**/*.wasm' });
    await page.goto(url, { waitUntil: 'load' });
    await page.getByText('No se pudo iniciar el motor SQL').waitFor();
    check(await page.getByRole('button', { name: 'Reintentar' }).isVisible(), 'engine: failure shows an error with a retry button');
    check(await page.locator('h1').isVisible(), 'engine: the theory stays readable when the engine fails');
    await ctx.close();
  }

  // 5. Brand intro does not block, plays once per session; theme persists
  {
    // The intro is skipped on purpose under "reduce motion", so this case runs with normal motion.
    const { ctx, page } = await newPage(browser, { skipIntro: false, reducedMotion: 'no-preference' });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.intro');
    await page.getByRole('button', { name: /Cambiar a modo claro/ }).click({ timeout: 8000 });
    check(await page.evaluate(() => !document.documentElement.classList.contains('dark')), 'intro: the page is usable while it plays');
    await page.waitForSelector('.intro', { state: 'detached', timeout: 6000 });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(300);
    check((await page.locator('.intro').count()) === 0, 'intro: it does not replay in the same session');
    check(await page.evaluate(() => !document.documentElement.classList.contains('dark')), 'theme: the light theme is remembered');
    await ctx.close();
  }

  // 6. Keyboard
  {
    const { ctx, page } = await newPage(browser);
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForSelector('h1');
    await page.keyboard.press('Tab');
    check((await page.evaluate(() => document.activeElement.textContent.trim())) === 'Saltar al contenido', 'keyboard: first Tab reaches the skip link');
    await page.getByRole('tab', { name: /Teoría/ }).focus();
    await page.keyboard.press('ArrowRight');
    check((await page.getByRole('tab', { name: /Práctica/ }).getAttribute('aria-selected')) === 'true', 'keyboard: arrow keys move between tabs');
    await page.getByRole('button', { name: /Logros/ }).first().click();
    await page.getByRole('heading', { name: 'Logros' }).waitFor();
    await page.keyboard.press('Escape');
    check(await page.evaluate(() => !document.querySelector('dialog[open]')), 'keyboard: Escape closes dialogs');
    await ctx.close();
  }

  // 7. Footer credits: both links open in a new tab and point to the right place
  {
    const { ctx, page } = await newPage(browser);
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForSelector('h1');
    const links = await page.evaluate(() =>
      [...document.querySelectorAll('footer a')].map((a) => ({ href: a.href, target: a.target, rel: a.rel, text: a.textContent.trim() })),
    );
    const creator = links.find((l) => l.text.includes('Matías Rodrigo Bellido'));
    const course = links.find((l) => l.text.startsWith('Dalto'));
    check(!!creator && creator.href.startsWith('https://www.linkedin.com/in/') && creator.target === '_blank' && creator.rel.includes('noopener'), 'footer: creator link goes to LinkedIn in a new tab');
    check(!!course && course.href === 'https://www.youtube.com/watch?v=DFg1V-rO6Pg' && course.target === '_blank', 'footer: course link goes to the Dalto video in a new tab');
    await ctx.close();
  }

  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => {
  console.error('ERROR', e.message.split('\n')[0]);
  process.exit(1);
});
