import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { ROUTES } from "../src/routes/config.js";
import { INSTITUTIONAL_PATHS } from "../sitemap.js";

const port = 4180;
const origin = `http://127.0.0.1:${port}`;
const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const attempts = 3;
const timeout = 60000;
const failures = [];

const output = (path) => (path === "/" ? `${dist}index.html` : `${dist}${path.slice(1)}/index.html`);

async function forward(route) {
  const request = route.request();
  if (!["fetch", "xhr"].includes(request.resourceType())) return route.continue();
  const { origin: _, referer: __, ...headers } = request.headers();
  const response = await route.fetch({ headers });
  await route.fulfill({ response, headers: { ...response.headers(), "access-control-allow-origin": "*" } });
}

async function waitServer() {
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      if ((await fetch(origin)).ok) return;
    } catch {
      /* Server still starting. */
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("O vite preview não respondeu.");
}

async function renderOnce(browser, path) {
  const page = await browser.newPage();
  page.setDefaultTimeout(timeout);
  const errors = [];
  await page.route((url) => url.origin !== origin, forward);
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await page.goto(`${origin}${path}`, { waitUntil: "networkidle" });
    await page.waitForFunction(() => !document.querySelector("#root .loading-state, #root .spinner-border"));
    if (await page.$("#root .alert-danger")) errors.push("A página exibiu uma falha ao carregar os dados.");
    if (!(await page.$("#root h1"))) errors.push("A página não renderizou o título.");
  } catch (error) {
    errors.push(error.message.split("\n")[0]);
  }
  if (errors.length) {
    await page.close();
    return { errors };
  }
  const html = await page.evaluate(() => {
    document.getElementById("root").dataset.path = location.pathname;
    return `<!doctype html>\n${document.documentElement.outerHTML}`;
  });
  await page.close();
  return { html, errors };
}

async function render(browser, path) {
  let reason = "";
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const result = await renderOnce(browser, path);
    if (!result.errors.length) return result;
    reason = result.errors.join(" | ");
    if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
  }
  return { errors: [reason] };
}

const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1", "--port", String(port), "--strictPort"], { stdio: "ignore" });
const browser = await chromium.launch();
try {
  await waitServer();
  const spa = String(await readFile(`${dist}index.html`));
  await writeFile(`${dist}404.html`, spa.replace("</head>", '<meta name="robots" content="noindex" /></head>'));
  const paths = [...ROUTES.map((route) => route.path), ...INSTITUTIONAL_PATHS];
  const pages = [];
  for (const path of paths) {
    const { html, errors } = await render(browser, path);
    if (errors.length) failures.push(`${path}: ${errors[0]}`);
    pages.push([path, errors.length ? spa : html]);
  }
  pages.push(["/conta", spa]);
  for (const [path, html] of pages) {
    await mkdir(dirname(output(path)), { recursive: true });
    await writeFile(output(path), html);
  }
  console.log(`Pré-renderizadas ${paths.length - failures.length} de ${paths.length} rotas.`);
  if (failures.length) console.error(`[prerender] Rotas com fallback da SPA:\n${failures.map((failure) => `  - ${failure}`).join("\n")}`);
} catch (error) {
  console.error(`Falha na pré-renderização: ${error.message}`);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.kill();
}
