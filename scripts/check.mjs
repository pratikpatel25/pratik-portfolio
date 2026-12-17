// Lints the generated site. Exits non-zero on any problem. Run via `npm run build` or `npm run lint`.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { showGithubSection } from '../content/github-repos.mjs';
import { site } from '../content/site.mjs';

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
  if (/<p(?![^>]*form-status)[^>]*>\s*<\/p>/.test(body)) fail(f, 'empty <p>');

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

// 9b. SEO: canonical, social image, sitemap and robots
if (site.siteUrl) {
  if (/\/$/.test(site.siteUrl)) fail('content/site.mjs', 'siteUrl must not end with a slash');
  const imgFiles = (h) => [...h.matchAll(/<meta (?:property="og:image"|name="twitter:image") content="([^"]+)"/g)].map((m) => m[1]);
  for (const p of pages) {
    const h = read(p);
    const expected = p === 'index.html' ? `${site.siteUrl}/` : `${site.siteUrl}/${rel(p).replace(/index\.html$/, '')}`;
    const canon = h.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (canon !== expected) fail(p, `canonical is "${canon}", expected "${expected}"`);
    if (!h.includes(`<meta property="og:url" content="${expected}">`)) fail(p, 'og:url missing or does not match canonical');
    const imgs = imgFiles(h);
    if (!imgs.length) fail(p, 'no og:image / twitter:image');
    for (const u of imgs) {
      const path = u.replace(site.siteUrl + '/', '');
      if (!u.startsWith(site.siteUrl + '/') || !existsSync(join(root, path))) fail(p, `social image does not exist: ${u}`);
      else if (!/\.(png|jpe?g)$/i.test(path)) fail(p, `social image must be PNG or JPG: ${u}`);
    }
    if (!/<meta name="twitter:card" content="summary_large_image">/.test(h)) fail(p, 'twitter:card should be summary_large_image');
  }
  const sm = existsSync(join(root, 'sitemap.xml')) ? read('sitemap.xml') : '';
  if (!sm) fail('sitemap.xml', 'missing');
  for (const p of pages) {
    const loc = p === 'index.html' ? `${site.siteUrl}/` : `${site.siteUrl}/${rel(p).replace(/index\.html$/, '')}`;
    if (!sm.includes(`<loc>${loc}</loc>`)) fail('sitemap.xml', `missing ${loc}`);
  }
  const rb = existsSync(join(root, 'robots.txt')) ? read('robots.txt') : '';
  if (!rb.includes(`Sitemap: ${site.siteUrl}/sitemap.xml`)) fail('robots.txt', 'missing or has no Sitemap line');
  if (/^Disallow:\s*\/\s*$/m.test(rb)) fail('robots.txt', 'blocks the whole site');
  if (!/<meta name="robots" content="noindex">/.test(read('work/index.html'))) fail('work/index.html', 'redirect page should be noindex');
}

// 9c. SEO: structured data parses, title/description lengths, image alt text
for (const p of pages) {
  const h = read(p);
  const blocks = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!blocks.length) fail(p, 'no JSON-LD structured data');
  for (const m of blocks) {
    let data;
    try { data = JSON.parse(m[1]); } catch (e) { fail(p, 'invalid JSON-LD: ' + e.message); continue; }
    if (data['@context'] !== 'https://schema.org') fail(p, 'JSON-LD @context should be https://schema.org');
    const nodes = data['@graph'] || [data];
    const types = nodes.map((n) => n['@type']);
    if (p === 'index.html' && site.siteUrl) for (const t of ['WebSite', 'ProfilePage', 'Person', 'ProfessionalService']) if (!types.includes(t)) fail(p, `JSON-LD missing ${t}`);
    if (p !== 'index.html' && site.siteUrl) for (const t of ['BreadcrumbList', 'CreativeWork']) if (!types.includes(t)) fail(p, `JSON-LD missing ${t}`);
    const ids = new Set(nodes.map((n) => n['@id']).filter(Boolean));
    const refs = JSON.stringify(nodes).match(/"@id":"[^"]+"/g) || [];
    void ids; void refs;
  }
  const title = h.match(/<title>([^<]*)<\/title>/)?.[1].replace(/&amp;/g, '&') ?? '';
  const desc = h.match(/<meta name="description" content="([^"]*)"/)?.[1].replace(/&amp;/g, '&') ?? '';
  if (title.length > 65) fail(p, `title is ${title.length} characters (keep it under about 60)`);
  if (desc.length < 70 || desc.length > 165) fail(p, `meta description is ${desc.length} characters (aim for 70-160)`);
  for (const m of stripNonText(h).matchAll(/<img\b[^>]*>/g)) if (/\balt=""/.test(m[0]) && !/aria-hidden/.test(m[0])) fail(p, 'content image with empty alt: ' + m[0].slice(0, 80));
}

// 9d. Hosting hygiene: 404 page, valid vercel.json with security headers, nothing private published
if (!existsSync(join(root, '404.html'))) fail('404.html', 'missing');
else if (!/<meta name="robots" content="noindex">/.test(read('404.html'))) fail('404.html', 'should be noindex');
try {
  const v = JSON.parse(read('vercel.json'));
  const keys = (v.headers || []).flatMap((h) => h.headers.map((x) => x.key));
  for (const k of ['Content-Security-Policy', 'X-Content-Type-Options', 'Referrer-Policy']) if (!keys.includes(k)) fail('vercel.json', `missing ${k} header`);
} catch (e) { fail('vercel.json', 'invalid: ' + e.message); }
if (!existsSync(join(root, '.vercelignore'))) fail('.vercelignore', 'missing (source files would be published)');
for (const p of pages) if (/<script(?![^>]*(?:src=|type="application\/ld\+json"))[^>]*>/.test(read(p))) fail(p, 'inline script would be blocked by the Content-Security-Policy');

// 9e. Contact form (only when an endpoint is configured)
{
  const idx = read('index.html');
  const hasForm = /<form[^>]*id="contactForm"/.test(idx);
  if (site.contactFormUrl && !hasForm) fail('index.html', 'contactFormUrl is set but the form is missing');
  if (!site.contactFormUrl && hasForm) fail('index.html', 'form rendered without contactFormUrl');
  if (hasForm) {
    if (!/^https:\/\//.test(site.contactFormUrl)) fail('content/site.mjs', 'contactFormUrl must be https');
    const form = idx.match(/<form[\s\S]*?<\/form>/)[0];
    for (const m of form.matchAll(/<(?:input|textarea)\b[^>]*\bid="([^"]+)"[^>]*>/g))
      if (!/type="hidden"/.test(m[0]) && !new RegExp(`<label for="${m[1]}"`).test(form)) fail('index.html', `form field #${m[1]} has no label`);
    if (!/name="_gotcha"/.test(form)) fail('index.html', 'form is missing the spam honeypot');
    const host = new URL(site.contactFormUrl).origin;
    const csp = JSON.parse(read('vercel.json')).headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value;
    if (!csp.includes(`connect-src 'self' ${host}`) || !csp.includes(host + ' ')) fail('vercel.json', `CSP does not allow ${host}`);
  }
}

// 9f. SEO wording: the home page must keep its key search phrases (visible text, title and description)
{
  const idx = read('index.html');
  const visible = stripNonText(idx).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
  const head = (idx.match(/<title>[^<]*<\/title>/)?.[0] ?? '') + (idx.match(/<meta name="description" content="[^"]*"/)?.[0] ?? '');
  for (const phrase of ['Hire Pratik Patel', 'React', 'Next.js', 'WordPress', 'Ahmedabad', 'front-end developer', 'frontend developer', 'UI/UX', 'product design', 'UI designer', 'UX designer', 'web designer'])
    if (!visible.toLowerCase().includes(phrase.toLowerCase())) fail('index.html', `visible text is missing the phrase "${phrase}"`);
  for (const phrase of ['Hire Pratik Patel', 'React', 'Next.js', 'WordPress'])
    if (!head.replace(/&amp;/g, '&').includes(phrase)) fail('index.html', `title/description is missing "${phrase}"`);
}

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
