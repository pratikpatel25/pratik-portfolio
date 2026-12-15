// Lints the generated site. Exits non-zero on any problem. Run via `npm run build` or `npm run lint`.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { showGithubSection } from '../content/github-repos.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const fail = (file, msg) => errors.push(`${file}: ${msg}`);

const pages = ['index.html'];
for (const d of readdirSync(join(root, 'work'))) {
  const f = join('work', d, 'index.html');
  if (existsSync(join(root, f))) pages.push(f);
}
const caseDirs = pages.filter((p) => p.startsWith('work'));
const rel = (p) => p.replace(/\\/g, '/');

const cache = new Map();
const read = (p) => (cache.has(p) ? cache.get(p) : (cache.set(p, readFileSync(join(root, p), 'utf8')), cache.get(p)));
const stripNonText = (h) =>
  h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '');
const idsOf = (h) => [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);

const titles = new Set();
const descs = new Set();

for (const page of pages) {
  const html = read(page);
  const body = stripNonText(html);
  const f = rel(page);

  // 1. No placeholders in visible text or attributes
  const visible = body.replace(/<div class="code-line">.*<\/div>/g, '').replace(/<[^>]+>/g, ' '); // hero code sample legitimately contains array brackets
  const m = visible.match(/\[[^\]]*\]/);
  if (m) fail(f, `placeholder text in square brackets would be published: ${m[0]}`);

  // 2. Heading order
  const heads = [...body.matchAll(/<h([1-6])[\s>]/g)].map((x) => +x[1]);
  if (heads.filter((h) => h === 1).length !== 1 && f !== 'work/index.html') fail(f, 'page must have exactly one <h1>');
  heads.forEach((h, i) => {
    if (i > 0 && h > heads[i - 1] + 1) fail(f, `heading level skips from h${heads[i - 1]} to h${h}`);
  });

  // 3. External links
  for (const a of body.matchAll(/<a\b[^>]*>/g)) {
    const tag = a[0];
    if (/target="_blank"/.test(tag) && !/rel="[^"]*noopener[^"]*noreferrer[^"]*"/.test(tag))
      fail(f, `target=_blank without rel="noopener noreferrer": ${tag.slice(0, 80)}`);
  }

  // 4. Duplicate ids and aria-labelledby targets
  const ids = idsOf(html);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) fail(f, `duplicate id(s): ${[...new Set(dupes)].join(', ')}`);
  for (const l of body.matchAll(/aria-labelledby="([^"]+)"/g))
    if (!ids.includes(l[1])) fail(f, `aria-labelledby points to missing id "${l[1]}"`);

  // 5. Images need alt text
  for (const im of body.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(im[0])) fail(f, 'image without alt text');

  // 6. Empty list items / paragraphs
  if (/<li[^>]*>\s*<\/li>/.test(body)) fail(f, 'empty <li>');
  if (/<p[^>]*>\s*<\/p>/.test(body)) fail(f, 'empty <p>');

  // 7. Internal links and fragments resolve
  const baseDir = dirname(join(root, page));
  for (const a of body.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const href = a[1];
    if (/^(https?:|mailto:|tel:)/.test(href)) continue;
    const [pathPart, frag] = href.split('#');
    let target = pathPart ? resolve(baseDir, pathPart) : join(root, page);
    if (pathPart && existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
    if (!existsSync(target)) {
      fail(f, `broken link: ${href}`);
      continue;
    }
    if (frag && target.endsWith('.html')) {
      const tp = relative(root, target);
      if (!idsOf(read(tp)).includes(frag)) fail(f, `link fragment not found: ${href}`);
    }
  }

  // 8. Case study SEO
  if (caseDirs.includes(page)) {
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    if (!title) fail(f, 'missing <title>');
    else if (titles.has(title)) fail(f, 'duplicate <title>');
    else titles.add(title);
    if (!desc) fail(f, 'missing meta description');
    else {
      if (desc.length > 170) fail(f, `meta description too long (${desc.length})`);
      if (descs.has(desc)) fail(f, 'duplicate meta description');
      descs.add(desc);
    }
    for (const p of ['og:title', 'og:description', 'og:type'])
      if (!html.includes(`<meta property="${p}"`)) fail(f, `missing ${p}`);
  }
}

// 9. index.html: card count matches the stat and every card links to a real page
const index = read('index.html');
const cards = [...index.matchAll(/<article class="project-card/g)].length;
const stat = index.match(/<div class="stat-num">(\d+)<\/div><div class="stat-label">Projects Showcased/)?.[1];
if (String(cards) !== stat) fail('index.html', `Projects Showcased stat (${stat}) does not match card count (${cards})`);
if (cards !== caseDirs.length) fail('index.html', `${cards} cards but ${caseDirs.length} case study pages`);
if (showGithubSection && !/<h2[^>]*>Open source &amp; code<\/h2>/.test(index)) fail('index.html', 'GitHub section heading missing');
if (/Lines Shipped/.test(index)) fail('index.html', '"Lines Shipped" stat should be replaced');
for (const c of index.matchAll(/<article class="project-card[\s\S]*?<\/article>/g))
  if (!/Read case study/.test(c[0])) fail('index.html', 'project card without "Read case study" link');

// 10. Banned strings anywhere the site could publish them
const publishable = [...pages, 'assets/styles.css', 'assets/site.js', 'package.json'];
for (const f of readdirSync(join(root, 'content'))) if (/\.(mjs|json|js)$/.test(f)) publishable.push(join('content', f));
for (const f of publishable)
  if (new RegExp('capacite' + '-pro' + 'duct', 'i').test(read(f))) fail(rel(f), 'must not mention a private repository that is excluded from the site');

if (errors.length) {
  console.error(`Lint failed with ${errors.length} problem(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Lint passed: ${pages.length} pages checked, no problems.`);
