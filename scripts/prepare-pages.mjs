import assert from "node:assert/strict";
import { readdir, readFile, writeFile } from "node:fs/promises";

// Run in the disposable Pages checkout, leaving the source URLs unversioned.
const revision = process.env.GITHUB_SHA?.slice(0, 12);
assert.match(revision ?? "", /^[0-9a-f]{12}$/, "Missing GitHub Pages commit SHA");

const pages = new Map();
for (const file of await readdir(".")) {
  if (file.endsWith(".html")) pages.set(file, await readFile(file, "utf8"));
}

function navigation(file) {
  const nav = pages.get(file).match(/<nav class="header-nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.ok(nav, `${file}: missing header navigation`);
  const entries = [...nav.matchAll(/<a\b([^>]*)>([^<]+)<\/a>/g)];
  return entries.map(([, attrs, label]) => {
    const href = attrs.match(/\bhref="([^"]+)"/)?.[1];
    assert.equal(attrs.includes("is-current"), href === file, `${file}: wrong highlight for ${href}`);
    assert.equal(attrs.includes('aria-current="page"'), href === file, `${file}: wrong aria-current for ${href}`);
    return [href, label.trim()];
  });
}

const expected = navigation("index.html");
assert.deepEqual(expected.map(([href]) => href).sort(), [...pages.keys()].sort(), "Missing or duplicate page in navigation");
for (const file of pages.keys()) {
  assert.deepEqual(navigation(file), expected, `${file}: navigation labels, order or links differ from index.html`);
}

// A newly loaded page must not reuse another release's cached HTML, CSS or JS.
for (const [file, html] of pages) {
  const versioned = html.replace(/\b(href|src)="([\w.-]+\.(?:html|css|js))(#[^"]*)?"/g,
    (_, attr, path, hash = "") => `${attr}="${path}?v=${revision}${hash}"`);
  await writeFile(file, versioned);
}
