// Builds the site into docs/ from content.json. No dependencies: run `node build.mjs`.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const c = JSON.parse(readFileSync(join(root, 'content.json'), 'utf8'));
const wm = JSON.parse(readFileSync(join(root, 'src/wordmark.json'), 'utf8'));
const out = join(root, 'docs');
const origin = `https://${c.site.domain}`;

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Image sizes as built by source/prepare-images.sh
const dims = {
  hero: [2400, 1600], 'hero-tall': [1100, 1378], about: [1200, 1800],
  'live-beach': [2400, 1350], 'live-sx': [1100, 1466],
};

const ext = (url) => /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '';

function page({ base, path, title, description, noindex, body, preload = '' }) {
  const url = origin + path;
  const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="wm" viewBox="${wm.viewBox}"><path fill-rule="evenodd" d="${wm.d}"/></symbol></svg>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:site_name" content="jbbrsh">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${origin}/assets/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="icon" href="${base}favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Bangla:wdth,wght@75..125,300..800&display=swap">
${preload}<link rel="stylesheet" href="${base}assets/site.css">
</head>
<body>
${sprite}
${body}
</body>
</html>
`;
}

const mark = (label) => label
  ? `<svg class="wm" viewBox="${wm.viewBox}" role="img" aria-label="jbbrsh"><use href="#wm"/></svg>`
  : `<svg class="wm" viewBox="${wm.viewBox}" aria-hidden="true"><use href="#wm"/></svg>`;

function picture(base, name, widths, sizes, alt, { eager = false } = {}) {
  const [w, h] = dims[name] || [640, 640];
  const set = (e) => widths.map((x) => `${base}assets/img/${name}-${x}.${e} ${x}w`).join(', ');
  const load = eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"';
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img src="${base}assets/img/${name}-${widths[0]}.jpg" srcset="${set('jpg')}" sizes="${sizes}" alt="${esc(alt)}" width="${w}" height="${h}"${load}></picture>`;
}

const fallbackListen = c.music.more[0].url;

function footer(base, home) {
  return `<footer class="foot" id="contact">
  <div>
    <a class="foot-mark" href="${home}" aria-label="jbbrsh, home">${mark(false)}</a>
    <ul class="socials">
      ${c.socials.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener me">${esc(s.label)}</a></li>`).join('\n      ')}
    </ul>
  </div>
  <div class="foot-contact">
    <h3>Booking and press</h3>
    <p><a class="link" href="mailto:${esc(c.site.email)}">${esc(c.site.email)}</a></p>
    <p><a class="link" href="${base}press/">Press kit</a></p>
  </div>
  <p class="legal"><span>© ${c.site.year} ${esc(c.site.label)}</span></p>
</footer>`;
}

// ---------- Home ----------
function home() {
  const base = '';
  const h = c.hero;
  const nav = [['Music', '#music'], ['Videos', '#videos'], ['Live', '#live'], ['About', '#about']];
  if (c.signup.action) nav.push(['Sign up', '#signup']);
  const navLinks = nav.map(([t, u]) => `<a href="${u}">${t}</a>`).join('');

  const hero = `<section class="hero" aria-label="New release">
  <picture class="hero-bg">
    <source media="(max-width: 700px)" type="image/avif" srcset="assets/img/hero-tall-1100.avif">
    <source media="(max-width: 700px)" srcset="assets/img/hero-tall-1100.jpg">
    <source type="image/avif" srcset="assets/img/hero-1500.avif 1500w, assets/img/hero-2400.avif 2400w" sizes="100vw">
    <img src="assets/img/hero-1500.jpg" srcset="assets/img/hero-1500.jpg 1500w, assets/img/hero-2400.jpg 2400w" sizes="100vw" alt="${esc(h.photoAlt)}" width="2400" height="1600" fetchpriority="high">
  </picture>
  <nav class="hero-nav" aria-label="Sections">${navLinks}</nav>
  <div class="hero-body">
    <h1 class="mark">${mark(true)}</h1>
    <p class="release-title wide">${esc(h.title)}</p>
    <p class="release-line">${esc(h.line)}</p>
    <p class="actions"><a class="btn" href="${esc(h.listenUrl)}"${ext(h.listenUrl)}>${esc(h.listenLabel)}</a><a class="btn ghost" href="https://www.youtube.com/watch?v=${h.watchId}" data-play="${h.watchId}"${ext('https:')}>${esc(h.watchLabel)}</a></p>
  </div>
</section>`;

  const bar = `<header class="bar" id="bar">
  <a class="bar-mark" href="#top" aria-label="jbbrsh, back to top">${mark(false)}</a>
  <nav aria-label="Sections">${navLinks}</nav>
  <a class="btn" href="${esc(h.listenUrl)}"${ext(h.listenUrl)}>Listen</a>
</header>`;

  const who = `<section class="who" id="intro">
  <p class="statement wide">${esc(c.site.statement)}</p>
</section>`;

  const music = `<section class="sec" id="music">
  <h2 class="wide">Music <span class="bn" lang="bn">${esc(c.music.bangla)}</span></h2>
  <div class="grid">
    ${c.music.releases.map((r) => {
      const url = r.url || fallbackListen;
      return `<a class="rel" href="${esc(url)}"${ext(url)}>${picture(base, `cover-${r.cover}`, [320, 640], '(min-width: 900px) 23vw, 46vw', `${r.title} cover art`)}<b class="wide">${esc(r.title)}</b><span>${esc(r.meta)}</span></a>`;
    }).join('\n    ')}
  </div>
  <p class="sec-note">${esc(c.music.moreText)} ${c.music.more.map((m) => `<a class="link" href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.label)}</a>`).join(' and ')}.</p>
</section>`;

  const videos = `<section class="sec" id="videos">
  <h2 class="wide">Videos</h2>
  <div class="vgrid">
    ${c.videos.map((v) => {
      const watch = `https://www.youtube.com/watch?v=${v.id}`;
      const attrs = v.embed === false ? '' : ` data-id="${v.id}" data-title="${esc(v.title)}"`;
      return `<div class="video"><a class="vplay" href="${watch}" target="_blank" rel="noopener"${attrs} aria-label="Play ${esc(v.title)}"><img src="https://i.ytimg.com/vi/${v.id}/${v.thumb || 'maxresdefault'}.jpg" alt="" width="1280" height="720" loading="lazy" decoding="async"></a><b class="wide">${esc(v.title)}</b><span>${esc(v.meta)}</span></div>`;
    }).join('\n    ')}
  </div>
</section>`;

  const L = c.live;
  const live = `<section class="live" id="live">
  <figure class="live-photo">
    ${picture(base, 'live-beach', [1300, 2400], '100vw', L.photoAlt)}
    <figcaption class="live-cap"><h2 class="wide">${esc(L.heading)}</h2><p>${esc(L.caption)}</p></figcaption>
  </figure>
  <div class="live-body">
    <div>
      <ul class="stages">
        ${L.stages.map((s) => `<li><b class="wide">${esc(s.what)}</b><span>${esc(s.detail)}</span></li>`).join('\n        ')}
      </ul>
      <a class="btn" href="mailto:${esc(c.site.email)}?subject=${encodeURIComponent('Booking jbbrsh')}">${esc(L.bookLabel)}</a>
    </div>
    <figure class="live-side">
      ${picture(base, 'live-sx', [1100], '(min-width: 900px) 38vw, 92vw', L.sidePhotoAlt)}
      <figcaption>${esc(L.sideCaption)}</figcaption>
    </figure>
  </div>
</section>`;

  const item = (x) => {
    const inner = `<b class="wide">${esc(x.name)}</b><span>${esc(x.detail)}</span>`;
    return x.url ? `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${inner}</a></li>` : `<li><div>${inner}</div></li>`;
  };
  const seen = `<section class="sec cols" id="press">
  <div>
    <h2 class="wide">On screen</h2>
    <ul class="list">
      ${c.screen.map(item).join('\n      ')}
    </ul>
  </div>
  <div>
    <h2 class="wide">Press</h2>
    <ul class="list">
      ${c.press.map(item).join('\n      ')}
    </ul>
  </div>
</section>`;

  const Q = c.quote;
  const quote = Q ? `<section class="sec pull">
  <blockquote class="wide"><p>“${esc(Q.text)}”</p></blockquote>
  <p class="pull-by"><a class="link" href="${esc(Q.url)}" target="_blank" rel="noopener">${esc(Q.source)}</a></p>
</section>` : '';

  const A = c.about;
  const about = `<section class="sec about" id="about">
  <figure class="about-photo">${picture(base, 'about', [700, 1200], '(min-width: 900px) 38vw, 92vw', A.photoAlt)}</figure>
  <div class="about-text">
    <h2 class="wide">${esc(A.heading)}</h2>
    ${A.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('\n    ')}
    <a class="btn ghost" href="press/">Open the press kit</a>
  </div>
</section>`;

  const S = c.signup;
  // The form is Kit's: its script (loaded below) sends the address, shows
  // the message from data-options, and runs Kit's spam check when needed.
  // Without the script the form still posts and lands on Kit's own page.
  const kitOptions = JSON.stringify({ settings: {
    after_subscribe: { action: 'message', success_message: S.success, redirect_url: '' },
    recaptcha: { enabled: false },
    return_visitor: { action: 'show', custom_content: '' },
  } });
  const signup = S.action ? `<section class="sec signup" id="signup">
  <h2 class="wide">${esc(S.heading)}</h2>
  <p>${esc(S.text)}</p>
  <form action="${esc(S.action)}" method="post" target="_blank" aria-live="polite" data-sv-form="${esc(S.formId)}" data-uid="${esc(S.uid)}" data-format="inline" data-version="5" data-options="${esc(kitOptions)}">
    <ul data-element="errors" data-group="alert"></ul>
    <div data-element="fields">
      <label class="skip" for="email">Email address</label>
      <input id="email" type="email" name="email_address" placeholder="Email address" autocomplete="email" required>
      <button class="btn" type="submit" data-element="submit">${esc(S.button)}</button>
    </div>
  </form>
  <p class="signup-by"><a href="https://kit.com/features/forms?utm_campaign=poweredby&amp;utm_content=form&amp;utm_medium=referral&amp;utm_source=dynamic" target="_blank" rel="nofollow noopener">Built with Kit</a></p>
</section>` : '';
  const kitScript = S.action ? '\n<script src="https://f.convertkit.com/ckjs/ck.5.js" defer></script>' : '';

  const ld = {
    '@context': 'https://schema.org', '@type': 'MusicGroup',
    name: 'jbbrsh', url: origin + '/', image: origin + '/assets/og.jpg',
    description: c.site.statement, genre: ['Hip hop', 'Afrobeats'],
    foundingLocation: { '@type': 'Place', name: 'Austin, Texas' },
    sameAs: c.socials.map((s) => s.url),
  };

  const preload = `<link rel="preload" as="image" type="image/avif" href="assets/img/hero-tall-1100.avif" media="(max-width: 700px)">
<link rel="preload" as="image" type="image/avif" imagesrcset="assets/img/hero-1500.avif 1500w, assets/img/hero-2400.avif 2400w" imagesizes="100vw" media="(min-width: 701px)">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
`;

  const body = `<a class="skip" href="#music">Skip to the music</a>
${bar}
<main id="top">
${hero}
${who}
${music}
${videos}
${live}
${quote}
${seen}
${about}
${signup}
</main>
${footer(base, '#top')}
<script src="assets/site.js" defer></script>${kitScript}`;

  return page({ base, path: '/', title: c.site.title, description: c.site.description, body, preload });
}

// ---------- Press kit ----------
function kit() {
  const base = '../';
  const k = c.kit;
  const body = `<div class="kit">
<header class="kit-head">
  <a class="bar-mark" href="../" aria-label="jbbrsh, home">${mark(false)}</a>
  <a class="btn ghost" href="mailto:${esc(c.site.email)}">Email ${esc(c.site.email)}</a>
</header>
<main>
<section class="kit-title">
  <h1 class="wide">Press kit</h1>
  <p>${esc(k.intro)}</p>
</section>

<section class="sec">
  <h2 class="wide">Quick facts</h2>
  <dl class="facts">
    ${k.facts.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('\n    ')}
  </dl>
</section>

<section class="sec">
  <h2 class="wide">Bio</h2>
  ${k.bios.map((b) => `<div class="bio"><h3>${esc(b.label)}</h3>${b.text.map((p) => `<p>${esc(p)}</p>`).join('')}</div>`).join('\n  ')}
</section>

<section class="sec">
  <h2 class="wide">Start with these</h2>
  <ul class="list">
    ${k.tracks.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener"><b class="wide">${esc(x.name)}</b><span>${esc(x.detail)}</span></a></li>`).join('\n    ')}
  </ul>
</section>

<section class="sec cols">
  <div>
    <h2 class="wide">On screen</h2>
    <ul class="list">
      ${c.screen.map((x) => x.url
        ? `<li><a href="${esc(x.url)}" target="_blank" rel="noopener"><b class="wide">${esc(x.name)}</b><span>${esc(x.detail)}</span></a></li>`
        : `<li><div><b class="wide">${esc(x.name)}</b><span>${esc(x.detail)}</span></div></li>`).join('\n      ')}
    </ul>
  </div>
  <div>
    <h2 class="wide">Press</h2>
    <ul class="list">
      ${c.press.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener"><b class="wide">${esc(x.name)}</b><span>${esc(x.detail)}</span></a></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="sec">
  <h2 class="wide">Live</h2>
  <ul class="list">
    ${c.live.stages.map((s) => `<li><div><b class="wide">${esc(s.what)}</b><span>${esc(s.detail)}</span></div></li>`).join('\n    ')}
  </ul>
</section>

<section class="sec">
  <h2 class="wide">Photos and logo</h2>
  <div class="photos">
    ${k.photos.map((p) => `<a href="../assets/press/${p.file}.jpg" download><img src="../assets/press/${p.file}-preview.jpg" alt="" loading="lazy" decoding="async"><span>${esc(p.label)} Download JPG</span></a>`).join('\n    ')}
    <a href="../assets/jbbrsh-wordmark.svg" download><div class="logo-tile">${mark(false)}</div><span>Wordmark. Download SVG</span></a>
    <a href="../assets/press/jbbrsh-wordmark.png" download><div class="logo-tile">${mark(false)}</div><span>Wordmark, transparent. Download PNG</span></a>
  </div>
</section>

<section class="sec">
  <h2 class="wide">Contact</h2>
  <p class="sec-note">Booking, press, features and sync: <a class="link" href="mailto:${esc(c.site.email)}">${esc(c.site.email)}</a></p>
</section>
</main>
${footer(base, '../')}
</div>`;
  return page({ base, path: '/press/', title: 'jbbrsh press kit', description: 'Bios, photos, links and contact for jbbrsh.', noindex: true, body });
}

function notFound() {
  const body = `<main class="kit-title" style="min-height:70vh">
  <a class="bar-mark" href="/" aria-label="jbbrsh, home" style="width:min(70vw,420px);margin-bottom:48px">${mark(false)}</a>
  <h1 class="wide">That page isn't here.</h1>
  <p>The link may be old. The music is on the home page.</p>
  <p style="margin-top:28px"><a class="btn" href="/">Go to the home page</a></p>
</main>`;
  return page({ base: '/', path: '/404.html', title: 'Page not found | jbbrsh', description: 'Page not found.', noindex: true, body });
}

mkdirSync(join(out, 'assets'), { recursive: true });
mkdirSync(join(out, 'press'), { recursive: true });
writeFileSync(join(out, 'index.html'), home());
writeFileSync(join(out, 'press/index.html'), kit());
writeFileSync(join(out, '404.html'), notFound());
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc></url></urlset>\n`);
writeFileSync(join(out, '.nojekyll'), '');
// GitHub Pages reads the custom domain from this file.
writeFileSync(join(out, 'CNAME'), c.site.domain + '\n');
copyFileSync(join(root, 'src/site.css'), join(out, 'assets/site.css'));
copyFileSync(join(root, 'src/site.js'), join(out, 'assets/site.js'));
console.log('Built docs/');
