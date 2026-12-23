# Phishing Link Checker

[![Tests](https://github.com/0xjbr/phishing-link-checker/actions/workflows/tests.yml/badge.svg)](https://github.com/0xjbr/phishing-link-checker/actions/workflows/tests.yml)

Paste a suspicious link and see, in plain words, what is wrong with it. The link is never opened or sent anywhere: everything runs in your browser.

## [Check a link](https://0xjbr.github.io/phishing-link-checker/)

[![A fake PayPal address, explained](docs/screenshot.png)](https://0xjbr.github.io/phishing-link-checker/)

## What it looks for

- Famous names in the wrong place (`paypal.com.account-check.top`) or misspelled (`rnicrosoft.com`)
- The real destination hidden behind an `@`, a short link or a redirect
- Look-alike letters from other alphabets
- Raw IP addresses, unusual ports, unencrypted links and program downloads
- Address endings and free hosting that scams use often

It also shows who really owns the address, and copies a version that cannot be clicked, so you can report it safely.

## Limits

It reads the address, not the page. A new scam on a normal-looking address will pass, and an honest site can be flagged. **No warning signs does not mean safe.** The list of brands is short: [suggest one](https://github.com/0xjbr/phishing-link-checker/issues/new).

## Develop

The rules are in `engine.js`, the page in `template.html`. With Node.js:

```
node --test        # test the rules
node build.cjs     # rebuild index.html
```

---

Programmed by Saud Aljabri · © 2026
