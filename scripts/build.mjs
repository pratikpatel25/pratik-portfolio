// Generates index.html's Work / GitHub / stats regions and one page per case study.
// No dependencies: run with `node scripts/build.mjs` (or `npm run build`).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { caseStudies } from '../content/case-studies.mjs';
import { repos, githubSection, showGithubSection } from '../content/github-repos.mjs';
import { site } from '../content/site.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const EXT = 'target="_blank" rel="noopener noreferrer"';
const pad = (n) => String(n).padStart(2, '0');

// Placeholder text such as [add link] must never reach the site: fail the build if any slips into the data.
function assertNoPlaceholders(value, path) {
  if (typeof value === 'string') {
    if (/\[[^\]]*\]/.test(value)) throw new Error(`Placeholder in square brackets at ${path}: ${value}`);
  } else if (Array.isArray(value)) value.forEach((v, i) => assertNoPlaceholders(v, `${path}[${i}]`));
  else if (value && typeof value === 'object')
    Object.entries(value).forEach(([k, v]) => assertNoPlaceholders(v, `${path}.${k}`));
}
assertNoPlaceholders({ caseStudies, repos, githubSection }, 'content');

// Illustration for each project: assets/images/projects/<slug>.svg by convention.
// Override with an `illustration` path in the data, or set it to null to use the emoji fallback.
function illustrationOf(p) {
  if (p.illustration !== undefined) return p.illustration;
  const path = `assets/images/projects/${p.slug}.svg`;
  return existsSync(join(root, path)) ? path : null;
}

// ---------- shared fragments ----------
function extLinks(links) {
  return links.map((l) => `<a href="${esc(l.url)}" ${EXT}>${esc(l.label)} ↗</a>`).join('\n        ');
}

// ---------- index.html regions ----------
function workCard(p, i) {
  const c = p.card;
  const illo = illustrationOf(p);
  const links = c.links?.length
    ? `\n      <div class="project-links">\n        ${extLinks(c.links)}\n      </div>`
    : '';
  const foot = [
    `<a class="card-link" href="work/${p.slug}/">Read case study<span class="sr-only">: ${esc(p.title)}</span> →</a>`,
  ].filter(Boolean).join('\n        ');
  return `    <article class="project-card reveal">
      <span class="project-num" aria-hidden="true">${pad(i + 1)}</span>
      <div class="project-visual ${c.visual}" aria-hidden="true">${illo ? `<img class="pv-img" src="${esc(illo)}" alt="" width="800" height="320" loading="lazy" decoding="async">` : `<div class="pv-glow"></div><div class="pv-icon">${c.icon}</div>`}</div>
      <div class="project-domain">${esc(c.domain)}</div>
      <h3 class="project-title">${esc(p.title)}</h3>
      <p class="project-desc">${esc(c.summary)}</p>${links}
      <div class="project-tags">${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      <div class="project-foot">
        ${foot}
      </div>
      <div class="hover-line"></div>
    </article>`;
}

function repoCard(r) {
  return `      <li>
        <article class="repo-card reveal">
          <h3 class="repo-name">${esc(r.name)}</h3>
          <p class="repo-desc">${esc(r.description)}</p>
          <div class="project-tags">${r.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          <div class="project-foot"><a class="card-link" href="${esc(r.url)}" ${EXT}>View on GitHub<span class="sr-only">: ${esc(r.name)}</span> ↗</a></div>
        </article>
      </li>`;
}

const wp = caseStudies.find((p) => p.slug === 'wordpress-websites');
const wpSites = wp?.table?.rows.length ?? 0;

const statsHtml = `<div class="stats-bar">
  <div class="stat reveal"><div class="stat-num">8+</div><div class="stat-label">Years Experience</div></div>
  <div class="stat reveal" style="position:relative;"><div class="stat-num">${caseStudies.length}</div><div class="stat-label">Projects Showcased</div><div class="stat-tooltip">AI apps, React builds, Figma designs &amp; WordPress sites</div></div>
  <div class="stat reveal"><div class="stat-num">AI</div><div class="stat-label">Claude-Assisted Dev</div></div>
  <div class="stat reveal"><div class="stat-num">${wpSites}</div><div class="stat-label">Live WordPress Sites</div></div>
</div>`;

const projectsHtml = `<section id="projects" aria-labelledby="projects-title">
  <div class="section-tag">Selected Work</div>
  <h2 class="section-title" id="projects-title">Projects built to <em>perform</em></h2>
  <div class="projects-grid">
${caseStudies.map(workCard).join('\n')}
  </div>
</section>`;

const githubSectionHtml = `<section id="github" aria-labelledby="github-title">
  <div class="section-tag">GitHub</div>
  <h2 class="section-title" id="github-title">${esc(githubSection.title)}</h2>
  <p class="github-intro">${esc(githubSection.intro)} <a href="${esc(githubSection.profileUrl)}" ${EXT}>${esc(githubSection.profileLabel)}</a>.</p>
  <ul class="repo-grid">
${repos.map(repoCard).join('\n')}
  </ul>
</section>`;

const workHtml = projectsHtml + '\n\n' + (showGithubSection ? githubSectionHtml : `<!-- GitHub section hidden for now (set showGithubSection = true in content/github-repos.mjs)\n${githubSectionHtml.replace(/--/g,'- -')}\n-->`);

function fillRegion(html, name, body) {
  const re = new RegExp(`(<!-- BEGIN:${name} -->)[\\s\\S]*?(<!-- END:${name} -->)`);
  if (!re.test(html)) throw new Error(`Missing marker BEGIN:${name} / END:${name} in index.html`);
  return html.replace(re, (_, a, b) => `${a}\n${body}\n${b}`);
}

let index = readFileSync(join(root, 'index.html'), 'utf8');
index = fillRegion(index, 'stats', statsHtml);
index = fillRegion(index, 'work', workHtml);
writeFileSync(join(root, 'index.html'), index);

// ---------- case study pages ----------
function metaDescription(p) {
  const text = p.overview[0];
  if (text.length <= 158) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) || [text];
  let out = '';
  for (const s of sentences) {
    if ((out + s).trim().length > 158) break;
    out += s;
  }
  if (out.trim()) return out.trim();
  return text.slice(0, 155).replace(/\s+\S*$/, '') + '…';
}

const NAV = `<nav aria-label="Main">
  <a href="../../" class="nav-logo" aria-label="Pratik Patel - home">Pratik Patel</a>
  <ul class="nav-links" id="navLinks">
    <li><a href="../../#projects">Work</a></li>
    ${showGithubSection ? '<li><a href="../../#github">GitHub</a></li>' : ''}
    <li><a href="../../#about">About</a></li>
    <li><a href="../../#experience">Experience</a></li>
    <li><a href="../../#testimonials">Feedback</a></li>
  </ul>
  <a href="mailto:${esc(site.email)}" class="nav-cta">Hire Me</a>
  <button class="nav-toggle" id="navToggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="navLinks"><span></span><span></span><span></span></button>
</nav>`;

function tableHtml(t) {
  const cell = (c) => (typeof c === 'string' ? esc(c) : `<a href="${esc(c.url)}" ${EXT}>${esc(c.text)}</a>`);
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t.caption)}">
          <table class="case-table">
            <caption class="sr-only">${esc(t.caption)}</caption>
            <thead><tr>${t.columns.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
            <tbody>
${t.rows.map((r) => `              <tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${cell(c)}</th>` : `<td>${cell(c)}</td>`)).join('')}</tr>`).join('\n')}
            </tbody>
          </table>
        </div>`;
}

function section(id, heading, inner) {
  return `      <section class="case-section reveal" aria-labelledby="${id}">
        <h2 id="${id}">${heading}</h2>
        <div>
${inner}
        </div>
      </section>`;
}

function casePage(p, i) {
  const next = caseStudies[(i + 1) % caseStudies.length];
  const desc = metaDescription(p);
  const pageTitle = `${p.title} — Case Study | ${site.name}`;
  const url = site.siteUrl ? `${site.siteUrl}/work/${p.slug}/` : '';
  const image = site.siteUrl && site.ogImage ? `${site.siteUrl}/${site.ogImage}` : '';

  const linkRow = p.links.map((l) => `<a class="btn-outline" href="${esc(l.url)}" ${EXT}>${esc(l.label)} ↗<span class="sr-only"> (opens in a new tab)</span></a>`).join('\n          ');

  const illo = illustrationOf(p);
  const hero = illo
    ? `    <figure class="case-hero"><img src="../../${esc(illo)}" alt="Illustration representing the ${esc(p.title)} project" width="800" height="320"></figure>`
    : '';

  const gallery = p.images?.length
    ? `      <div class="case-gallery">
${p.images.map((im) => `        <figure class="case-figure"><img src="../../${esc(im.src)}" alt="${esc(im.alt)}" loading="lazy">${im.caption ? `<figcaption>${esc(im.caption)}</figcaption>` : ''}</figure>`).join('\n')}
      </div>`
    : '';

  const body = [
    section('overview', 'Overview', p.overview.map((t) => `          <p>${esc(t)}</p>`).join('\n') + (p.table ? `\n          ${tableHtml(p.table)}` : '')),
    section('role', 'My Role', `          <p>${esc(p.role)}</p>`),
    section('challenge', 'Challenge', `          <p>${esc(p.challenge)}</p>`),
    section('approach', 'Approach', `          <ol class="case-steps">\n${p.approach.map((s) => `            <li><span>${esc(s)}</span></li>`).join('\n')}\n          </ol>`),
    p.problems?.length
      ? section('problems', 'Problems I Solved', `          <ul class="case-list">\n${p.problems.map((q) => `            <li><strong>${esc(q.title)}:</strong> ${esc(q.text)}</li>`).join('\n')}\n          </ul>`)
      : '',
    section('outcome', 'Outcome', `          <ul class="case-list">\n${p.outcome.map((o) => `            <li>${esc(o)}</li>`).join('\n')}\n          </ul>`),
  ].filter(Boolean).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(desc)}">
${url ? `<link rel="canonical" href="${esc(url)}">\n` : ''}<meta property="og:type" content="article">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(desc)}">
${url ? `<meta property="og:url" content="${esc(url)}">\n` : ''}${image ? `<meta property="og:image" content="${esc(image)}">\n` : ''}<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">
<meta name="twitter:title" content="${esc(pageTitle)}">
<meta name="twitter:description" content="${esc(desc)}">
<link rel="icon" type="image/svg+xml" href="../../favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../assets/styles.css">
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<div class="cursor" id="cursor"></div>
<div class="cursor-ring" id="cursorRing"></div>

${NAV}

<main id="main" class="case-page">
  <article>
    <header class="case-header">
      <a class="case-crumb" href="../../#projects">← Back to work</a>
      <p class="project-domain">Case study · ${esc(p.card.domain)}</p>
      <h1 class="case-title">${esc(p.title)}</h1>
      <ul class="case-tags" aria-label="Tech stack">
${p.stack.map((t) => `        <li class="tag">${esc(t)}</li>`).join('\n')}
      </ul>
${linkRow ? `      <div class="case-links">\n          ${linkRow}\n      </div>` : ''}
    </header>
${hero}
    <!-- IMAGE SLOT (optional): add "images" for this project in content/case-studies.mjs. Nothing renders when it is empty. -->
${gallery}
${body}
    <nav class="case-nav" aria-label="Case study navigation">
      <a href="../../#projects"><span class="label">← Back</span><span class="name">Back to work</span></a>
      <a class="next" href="../${next.slug}/"><span class="label">Next project →</span><span class="name">${esc(next.title)}</span></a>
    </nav>
  </article>
</main>

<footer>
  <div class="footer-logo">Pratik Patel</div>
  <div class="footer-copy">© 2026 · Built with care, from Ahmedabad ♥</div>
</footer>

<script src="../../assets/site.js" defer></script>
</body>
</html>
`;
}

caseStudies.forEach((p, i) => {
  const dir = join(root, 'work', p.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), casePage(p, i));
});

// /work/ has no content of its own: send visitors to the Work section.
writeFileSync(
  join(root, 'work', 'index.html'),
  `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Work | ${esc(site.name)}</title>
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=../#projects">
<link rel="canonical" href="../#projects">
</head>
<body>
<p><a href="../#projects">Go to the Work section</a></p>
</body>
</html>
`
);

console.log(`Built ${caseStudies.length} case study pages, ${repos.length} repo card(s), index.html updated.`);
