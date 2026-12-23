const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), test = require('node:test');
const {analyze, ownedDomain, distance} = Function(fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8') + ';return {analyze, ownedDomain, distance}')();
const verdict = link => analyze(link).verdict;
const titles = link => analyze(link).findings.map(f => f.title).join(' | ');

test('honest links are not flagged as dangerous', () => {
  for (const link of ['https://www.paypal.com/signin', 'https://accounts.google.com/', 'https://login.microsoftonline.com', 'https://www.amazon.co.uk/gp/cart', 'https://0xjbr.github.io/x/', 'https://en.wikipedia.org/wiki/Phishing',
    'https://pineapple.example.org', 'https://www.absher.sa', 'example.com', 'https://www.bbc.co.uk/news', 'https://discord.gg/abc', 'https://goggles.com', 'https://web.whatsapp.com',
    'https://finance.yahoo.com', 'https://cloud.example.com', 'https://www.google.com.sa/search?q=x', 'https://www.google.com.eg', 'https://www.amazon.eg', 'https://github.blog', 'https://applebees.com', 'https://xn--mgbh0fb.example', 'https://example.com/app.js'])
    assert.notEqual(verdict(link), 'danger', link + ' ' + titles(link));
  assert.equal(verdict('https://www.paypal.com/'), 'clear');
});
test('imitations are dangerous', () => {
  for (const link of ['https://paypal.com.secure-login.top/', 'https://paypa1.com', 'https://rnicrosoft.com/login', 'https://micorsoft.com', 'https://faceb00k.com', 'https://apple-id-verify.com', 'https://dhl-delivery.click', 'https://netflix.vercel.app', 'https://instagarm.com', 'https://xn--pple-43d.com', 'https://google.com@evil.example/', 'http://192.168.4.9/login', 'https://example.com/invoice.pdf.exe', 'javascript:alert(1)', 'https://alrajhi-bank.xyz',
    'https://paypal-login.github.io', 'https://paypal.github.io', 'https://applesupport.com', 'https://app1e.com', 'https://paypal.tk', 'https://аррӏе.com'])
    assert.equal(verdict(link), 'danger', link + ' ' + titles(link));
});
test('suspicious but unclear links ask for care', () => {
  for (const link of ['https://bit.ly/3abc', 'http://example.com', 'https://example.com/?next=https://other.example/', 'https://example.com:8443/', 'https://shop.example.xyz'])
    assert.equal(verdict(link), 'careful', link + ' ' + titles(link));
});
test('finds who owns an address', () => {
  assert.equal(ownedDomain('a.b.example.com'), 'example.com');
  assert.equal(ownedDomain('www.alrajhibank.com.sa'), 'alrajhibank.com.sa');
  assert.equal(ownedDomain('evil.github.io'), 'evil.github.io');
  assert.equal(ownedDomain('google.com.evil.net'), 'evil.net');
});
test('reads defanged links and writes them safely', () => {
  const result = analyze('hxxps://paypa1[.]com/a');
  assert.equal(result.host, 'paypa1.com');
  assert.equal(result.safe, 'hxxps://paypa1[.]com/a');
});
test('rejects text that is not one link', () => {
  for (const text of ['', 'hello', 'two links.com here.com', 'mailto:a@b.com', 'ftp://example.com']) assert.throws(() => analyze(text), undefined, text);
});
test('decodes foreign letters', () => {
  assert.match(titles('https://xn--pple-43d.com'), /imitate English/);
  assert.match(analyze('https://bücher.example').findings[0].why, /"bücher\.example"/);
  assert.match(analyze('https://مثال.example').findings[0].why, /مثال/);
});
test('counts edits', () => { assert.equal(distance('google', 'goolge'), 1); assert.equal(distance('abc', 'abc'), 0); });
