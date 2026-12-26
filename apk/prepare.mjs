// Prepares the Capacitor project: writes capacitor.config.json and fills www/
//   APK_MODE=bundled  (default) the site files are packed inside the APK: pages open instantly and all links stay inside the app.
//                     Products, projects, texts and photos you edit in the admin still update by themselves (they come from the server).
//   APK_MODE=live     the app opens the published website; code changes show up without a new APK
//   SITE_URL          the published website address (GitHub Pages or your own domain)
//   EXTRA_HOSTS       optional, more addresses of YOUR site separated by commas (for example a custom domain),
//                     so links to them open inside the app and not in the browser
//   START_PAGE        the page the app opens on (default index.html, the same first page as the website)
import { cpSync, rmSync, mkdirSync, writeFileSync, readFileSync, appendFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const www = join(here, 'www');
const mode = (process.env.APK_MODE || 'bundled').toLowerCase();
const start = (process.env.START_PAGE || 'index.html').replace(/[^\w.\-]/g, '') || 'index.html';
let url = process.env.SITE_URL || 'https://example.github.io/your-repo/'; // the workflow always passes SITE_URL
url = new URL(url).href; // the host name is lower-cased here, Capacitor compares it case-sensitively
if (!url.endsWith('/')) url += '/';
if (!['live', 'bundled'].includes(mode)) throw new Error('APK_MODE must be "live" or "bundled"');
const hosts = [new URL(url).host].concat((process.env.EXTRA_HOSTS || '').split(',').map(h => h.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '')).filter(Boolean));

rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });

if (mode === 'bundled') {
  const skip = new Set(['apk', '.github', '.git', 'apps-script', 'node_modules', 'data', 'uploads', 'server.js', 'sw.js', 'package.json', 'package-lock.json', 'README.md', '.gitignore']);
  for (const name of readdirSync(root)) {
    if (skip.has(name) || name.startsWith('.')) continue;
    cpSync(join(root, name), join(www, name), { recursive: true });
  }
  // links written with the full website address (https://.../shop) are opened inside the app, not in the browser
  // HOOK_SITE_URL: the "Share" button of a product sends the website link, not the app's own address
  appendFileSync(join(www, 'config.js'), '\n// added by apk/prepare.mjs\nwindow.HOOK_SITE_HOSTS=' + JSON.stringify(hosts) + ';\nwindow.HOOK_SITE_URL=' + JSON.stringify(url) + ';\n');
  // if you pick another start page, the first page of each app start jumps to it; the menu still works after that
  if (start !== 'index.html') {
    const ix = join(www, 'index.html');
    const jump = '<script>try{if(!sessionStorage.getItem("hookstart")){sessionStorage.setItem("hookstart","1");location.replace(' + JSON.stringify(start) + ')}}catch(e){}</script>';
    writeFileSync(ix, readFileSync(ix, 'utf8').replace('<head>', '<head>' + jump));
  }
  if (!/HOOK_API\s*=\s*['"`]https:/.test(readFileSync(join(www, 'config.js'), 'utf8')))
    console.warn('WARNING: config.js has no Apps Script link (window.HOOK_API). The app will only show the built-in content, without accounts, orders or requests.');
} else {
  writeFileSync(join(www, 'index.html'), '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hook</title><body style="background:#FE502D;margin:0"><script>location.replace(' + JSON.stringify(url + start) + ')</script>');
}

const config = {
  appId: 'eg.hookagency.app',
  appName: 'Hook',
  webDir: 'www',
  backgroundColor: '#FE502D',
  android: {
    backgroundColor: '#FE502D',
    allowMixedContent: false,
    // the website looks for this word to know it runs inside the app
    appendUserAgent: 'HookApp'
  },
  server: { androidScheme: 'https',
    // inside the app a link to a page that is not there shows our own 404 page instead of a blank screen
    errorPath: '404.html' }
};
if (mode === 'live') {
  config.server.url = url;
  // every page of the site (its own address and your extra addresses) opens inside the app; other sites, mail,
  // phone and WhatsApp links go to the phone's own apps
  config.server.allowNavigation = hosts.map(h => h.replace(/:\d+$/, ''));
}
writeFileSync(join(here, 'capacitor.config.json'), JSON.stringify(config, null, 2) + '\n');

const count = d => readdirSync(d).reduce((n, f) => n + (statSync(join(d, f)).isDirectory() ? count(join(d, f)) : 1), 0);
console.log(`APK mode: ${mode} | starts on ${start} | own hosts: ${hosts.join(', ')}${mode === 'live' ? ' -> ' + url : ''} | www files: ${count(www)}`);
