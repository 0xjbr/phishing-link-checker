'use strict';
// Reads a link as text. It never opens the link or sends it anywhere.

const BRANDS = [
  ['PayPal', 'paypal', ['paypal.com', 'paypal.me', 'paypalobjects.com']],
  ['Microsoft', 'microsoft', ['microsoft.com', 'live.com', 'office.com', 'microsoftonline.com', 'microsoft365.com', 'windows.com']],
  ['Outlook', 'outlook', ['outlook.com', 'live.com', 'office.com', 'microsoft.com']],
  ['Apple', 'apple', ['apple.com']],
  ['iCloud', 'icloud', ['icloud.com', 'apple.com']],
  ['Google', 'google', ['google.com', 'google.com.sa', 'google.ae', 'google.co.uk', 'google.de', 'google.fr', 'google.co.in', 'withgoogle.com', 'google.dev', 'googleapis.com', 'googleusercontent.com']],
  ['Gmail', 'gmail', ['gmail.com', 'google.com']],
  ['Facebook', 'facebook', ['facebook.com', 'fb.com', 'facebookmail.com']],
  ['Instagram', 'instagram', ['instagram.com']],
  ['WhatsApp', 'whatsapp', ['whatsapp.com', 'whatsapp.net']],
  ['Telegram', 'telegram', ['telegram.org', 'telegram.me']],
  ['Snapchat', 'snapchat', ['snapchat.com']],
  ['TikTok', 'tiktok', ['tiktok.com']],
  ['Netflix', 'netflix', ['netflix.com']],
  ['Amazon', 'amazon', ['amazon.com', 'amazon.sa', 'amazon.ae', 'amazon.co.uk', 'amazon.de', 'amazon.in', 'amazon.fr', 'amazon.ca', 'amazonaws.com', 'aboutamazon.com']],
  ['LinkedIn', 'linkedin', ['linkedin.com']],
  ['GitHub', 'github', ['github.com', 'github.io', 'githubusercontent.com', 'githubstatus.com', 'github.blog']],
  ['Steam', 'steamcommunity', ['steamcommunity.com', 'steampowered.com']],
  ['Discord', 'discord', ['discord.com', 'discord.gg', 'discordapp.com']],
  ['Binance', 'binance', ['binance.com']],
  ['Coinbase', 'coinbase', ['coinbase.com']],
  ['DHL', 'dhl', ['dhl.com', 'dhl.de']],
  ['FedEx', 'fedex', ['fedex.com']],
  ['Aramex', 'aramex', ['aramex.com']],
  ['Absher', 'absher', ['absher.sa']],
  ['Al Rajhi Bank', 'alrajhi', ['alrajhibank.com.sa']],
];
const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'ow.ly', 'cutt.ly', 'rebrand.ly', 'rb.gy', 'shorturl.at', 't.ly', 'buff.ly', 'tiny.cc', 's.id']);
const HOSTING = new Set(['github.io', 'gitlab.io', 'vercel.app', 'netlify.app', 'pages.dev', 'workers.dev', 'web.app', 'firebaseapp.com', 'herokuapp.com', 'blogspot.com', 'weebly.com', 'wixsite.com', 'glitch.me', 'onrender.com', 'webflow.io', 'ngrok.io', 'ngrok-free.app', 'trycloudflare.com', 'duckdns.org']);
const SECOND_LEVEL = new Set(['com', 'co', 'net', 'org', 'gov', 'edu', 'ac', 'med', 'sch']);
const ABUSED_ENDINGS = new Set(['zip', 'mov', 'top', 'xyz', 'click', 'icu', 'cyou', 'cfd', 'sbs', 'rest', 'buzz', 'tk', 'ml', 'ga', 'cf', 'gq', 'monster', 'quest', 'bond']);
const PROGRAMS = /\.(exe|msi|scr|bat|cmd|ps1|vbs|jar|apk|dmg|pkg|iso|img|lnk|hta)$/i;
const PRESSURE = /(log-?in|sign-?in|verif|secur|account|password|wallet|unlock|suspend|confirm|billing|refund|prize|gift)/i;

function ownedDomain(host) {
  const parts = host.split('.');
  if (parts.length <= 2) return host;
  const lastTwo = parts.slice(-2).join('.');
  const country = parts.at(-1).length === 2 && SECOND_LEVEL.has(parts.at(-2));
  return parts.slice(country || HOSTING.has(lastTwo) ? -3 : -2).join('.');
}

function distance(a, b) {
  // Edits between two words; swapping two neighbours counts as one.
  const d = Array.from({length: a.length + 1}, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

const plain = word => word.replace(/0/g, 'o').replace(/[1!|]/g, 'l').replace(/3/g, 'e').replace(/5/g, 's').replace(/rn/g, 'm').replace(/vv/g, 'w');

// Letters from other alphabets that look like English ones.
const LOOKALIKES = {а: 'a', с: 'c', ԁ: 'd', е: 'e', һ: 'h', і: 'i', ј: 'j', ӏ: 'l', о: 'o', р: 'p', ԛ: 'q', ѕ: 's', ԝ: 'w', х: 'x', у: 'y', к: 'k', м: 'm', т: 't', в: 'b', н: 'h', α: 'a', ο: 'o', ρ: 'p', ν: 'v', ι: 'i', κ: 'k', τ: 't', ı: 'i', ɡ: 'g', ɑ: 'a'};

function decodeLabel(label) {
  // Punycode (RFC 3492): turns xn--pple-43d back into the letters people see.
  if (!label.startsWith('xn--')) return label;
  const code = label.slice(4), cut = code.lastIndexOf('-');
  const out = cut > 0 ? [...code.slice(0, cut)] : [];
  let n = 128, i = 0, bias = 72;
  for (let at = cut > 0 ? cut + 1 : 0; at < code.length;) {
    const before = i;
    for (let weight = 1, k = 36; ; k += 36) {
      const digit = parseInt(code[at++], 36);
      if (Number.isNaN(digit)) return label;
      const value = digit < 10 ? digit + 26 : digit - 10;
      i += value * weight;
      const limit = k <= bias ? 1 : k >= bias + 26 ? 26 : k - bias;
      if (value < limit) break;
      weight *= 36 - limit;
    }
    const size = out.length + 1;
    let delta = before === 0 ? Math.floor((i - before) / 700) : Math.floor((i - before) / 2);
    delta += Math.floor(delta / size);
    let k = 0;
    for (; delta > 455; k += 36) delta = Math.floor(delta / 35);
    bias = k + Math.floor(36 * delta / (delta + 38));
    n += Math.floor(i / size);
    i %= size;
    if (n > 0x10ffff) return label;
    out.splice(i++, 0, String.fromCodePoint(n));
  }
  return out.join('');
}

// Ordinary words that are one letter away from a brand.
const ORDINARY = new Set(['cloud', 'clouds', 'finance', 'discard', 'goggle', 'amazons']);
// Official addresses where anyone can publish a page.
const PUBLIC_PAGES = ['github.io', 'githubusercontent.com', 'amazonaws.com', 'googleapis.com'];
const under = (host, domain) => host === domain || host.endsWith('.' + domain);

function brandFinding(host, owned) {
  const isPublic = PUBLIC_PAGES.some(domain => under(host, domain));
  if (!isPublic && BRANDS.some(([, , domains]) => domains.some(domain => under(host, domain)))) return null;
  const words = host.split(/[.-]/).filter(Boolean);
  for (const [name, key, domains] of BRANDS) {
    if (domains.some(domain => under(host, domain))) continue;
    if (owned.startsWith(key + '.') && /^((com|co)\.)?[a-z]{2}$/.test(owned.slice(key.length + 1)) && !ABUSED_ENDINGS.has(owned.slice(-2)))
      return ['medium', `May be a country address of ${name}`, `We cannot confirm that ${owned} belongs to ${name}. Its main site is ${domains[0]}.`];
    // Short names appear inside ordinary words (pineapple), so they need a word such as "login" beside them.
    const uses = (word, brand) => word === brand || (brand.length >= 6 ? word.includes(brand) : brand.length === 5 && word.includes(brand) && /^(id|support|help|pay|store|team|service)|(id|support|help|pay|store|team|service)$/.test(word.replace(brand, '')) || word.includes(brand) && PRESSURE.test(word.replace(brand, '')));
    if (words.some(word => uses(word, key))) return ['high', `Uses the name ${name}, but it is not an address we know for ${name}`, `The site that owns this link is ${owned}. The main site of ${name} is ${domains[0]}. Scammers put a famous name somewhere in the address.`];
    if (key.length < 5) continue;
    const fake = words.find(word => uses(plain(word), plain(key)) || key.length >= 6 && word.length >= 5 && !ORDINARY.has(word) && distance(word, key) === 1);
    if (fake) return ['high', `Looks like ${name}, but is spelled differently`, `"${fake}" imitates "${key}". The main site of ${name} is ${domains[0]}.`];
  }
  return null;
}

function refang(text) {
  return text.trim().replace(/^[<"'(\[]+|[>"')\]]+$/g, '').replace(/\[\.\]|\(\.\)|\[dot\]/gi, '.').replace(/^hxxp/i, 'http').replace(/\[:\]/g, ':');
}

function analyze(input) {
  const text = refang(input);
  if (!text) throw new Error('Paste a link first.');
  if (/\s/.test(text)) throw new Error('Paste one link only, without other text.');
  if (/^(javascript|data|vbscript|file|blob):/i.test(text)) {
    return {verdict: 'danger', host: '', owned: '', safe: text.slice(0, 80), findings: [{level: 'high', title: 'This is not a normal web link', why: 'It can run code or open a file instead of a website. Do not open it.'}]};
  }
  if (/^(mailto|tel|sms|smsto|intent|market):/i.test(text)) throw new Error('Only http and https links can be checked.');
  let url;
  try { url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : 'https://' + text); } catch { throw new Error('That does not look like a web link.'); }
  if (!/^https?:$/.test(url.protocol)) throw new Error('Only http and https links can be checked.');
  const host = url.hostname.replace(/\.$/, '').toLowerCase();
  const numeric = /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.startsWith('[');
  if (!numeric && !host.includes('.')) throw new Error('That does not look like a web link.');
  const owned = numeric ? host : ownedDomain(host);
  const findings = [];
  const add = (level, title, why) => findings.push({level, title, why});

  if (url.username || url.password) add('high', 'Hides the real address behind an @ sign', `Everything before the @ is decoration. The link really goes to ${host}.`);
  if (numeric) add('high', 'Uses a number instead of a name', 'Real companies send you to a name, not to a raw IP address.');
  if (/(^|\.)xn--/.test(host)) {
    const seen = host.split('.').map(decodeLabel).join('.');
    const latin = [...seen].map(letter => LOOKALIKES[letter] || letter).join('');
    if (/^[a-z0-9.-]+$/.test(latin)) add('high', 'Uses foreign letters to imitate English ones', `It shows as "${seen}", but that is not ${latin}.`);
    else add('low', 'Uses letters from another alphabet', `It shows as "${seen}". Normal for a site in that language.`);
  }
  if (!numeric) {
    const brand = brandFinding(host, owned);
    if (brand) add(...brand);
  }
  if (SHORTENERS.has(owned)) add('medium', 'Short link: the real destination is hidden', 'You cannot tell where it goes until it opens. Ask the sender for the full link.');
  if (PROGRAMS.test(url.pathname)) add('high', 'Downloads a program', 'Do not run a file that came from a message, even from someone you know.');
  for (const value of url.searchParams.values()) {
    let target;
    try { target = new URL(value); } catch { continue; }
    if (/^https?:$/.test(target.protocol) && ownedDomain(target.hostname) !== owned) {
      add('medium', 'May send you on to another site', `It contains a second address: ${target.hostname}.`);
      break;
    }
  }
  if (url.protocol === 'http:') add('medium', 'Connection is not encrypted', 'Others on the network can read what you type. Never enter a password or card here.');
  const ending = host.split('.').at(-1);
  if (!numeric && ABUSED_ENDINGS.has(ending)) add('medium', `Ends in .${ending}, which scams use often`, 'Honest sites use it too, but look twice.');
  if (HOSTING.has(owned.split('.').slice(-2).join('.')) || ['sites.google.com', 'forms.gle'].includes(host) || PUBLIC_PAGES.some(domain => under(host, domain))) add('medium', 'Hosted on a free service', 'Anyone can create a page here in minutes. A bank or a shop would use its own address.');
  if (url.port) add('medium', `Uses an unusual port (${url.port})`, 'Public websites almost never need this.');
  if (!numeric && host.split('.').length - owned.split('.').length >= 3) add('medium', 'Very long address with many parts', `Only the end counts: ${owned}. The rest can say anything.`);
  if ((owned.split('.')[0].match(/-/g) || []).length >= 2) add('low', 'Many hyphens in the name', 'Common in throwaway scam addresses.');
  if (PRESSURE.test(host + url.pathname)) add('low', 'Mentions logging in, accounts or prizes', 'Normal on a site you opened yourself. Be careful if it came in a message.');

  const points = findings.reduce((sum, f) => sum + {high: 5, medium: 2, low: 1}[f.level], 0);
  const verdict = points >= 5 ? 'danger' : points >= 2 ? 'careful' : 'clear';
  const order = {high: 0, medium: 1, low: 2};
  findings.sort((a, b) => order[a.level] - order[b.level]);
  return {verdict, host, owned, findings, safe: url.href.replace(/^http/, 'hxxp').replace(host, host.replaceAll('.', '[.]'))};
}
