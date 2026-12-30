"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// plugins/tag-case-scout/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => FreeScoutPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");

// src/scanners.ts
var SCANNERS = {
  "conflict-scout": { command: "Find likely conflict copies", run: (app) => app.vault.getFiles().filter((f) => /(?:\s\(conflicted copy(?: [^)]+)?\)|-conflict(?: copy)?(?: \d+)?)(?=\.[^.]+$|$)/i.test(f.name)).map((f) => f.path) },
  "broken-link-scout": { command: "Find unresolved internal links", run: (app) => app.vault.getMarkdownFiles().flatMap((f) => (app.metadataCache.getFileCache(f)?.links ?? []).filter((l) => !app.metadataCache.getFirstLinkpathDest(l.link, f.path)).map((l) => `${f.path}: [[${l.link}]]`)) },
  "orphan-note-scout": { command: "Find notes with no incoming links", run: (app) => {
    const linked = new Set(Object.values(app.metadataCache.resolvedLinks).flatMap(Object.keys));
    return app.vault.getMarkdownFiles().filter((f) => !linked.has(f.path)).map((f) => f.path);
  } },
  "duplicate-name-scout": { command: "Find duplicate note names", run: (app) => {
    const groups = /* @__PURE__ */ new Map();
    for (const f of app.vault.getMarkdownFiles()) {
      const key = f.basename.normalize("NFKC").trim().toLocaleLowerCase();
      const group = groups.get(key) ?? [];
      group.push(f);
      groups.set(key, group);
    }
    return [...groups.values()].filter((g) => g.length > 1).flatMap((g) => g.map((f) => `${f.basename}: ${f.path}`));
  } },
  "empty-note-scout": { command: "Find empty notes", run: (app) => app.vault.getMarkdownFiles().filter((f) => f.stat.size === 0).map((f) => f.path) },
  "frontmatter-scout": { command: "Find notes without frontmatter", run: (app) => app.vault.getMarkdownFiles().filter((f) => !app.metadataCache.getFileCache(f)?.frontmatter).map((f) => f.path) },
  "tag-case-scout": { command: "Find tag capitalization variants", run: (app) => {
    const seen = /* @__PURE__ */ new Map();
    for (const f of app.vault.getMarkdownFiles()) for (const tag of app.metadataCache.getFileCache(f)?.tags ?? []) {
      const raw = tag.tag.replace(/^#/, "");
      const variants = seen.get(raw.toLocaleLowerCase()) ?? /* @__PURE__ */ new Set();
      variants.add(raw);
      seen.set(raw.toLocaleLowerCase(), variants);
    }
    return [...seen.values()].filter((v) => v.size > 1).flatMap((v) => [...v].sort());
  } },
  "stale-note-scout": { command: "Find notes untouched for 90 days", run: (app) => {
    const cutoff = Date.now() - 90 * 864e5;
    return app.vault.getMarkdownFiles().filter((f) => f.stat.mtime < cutoff).map((f) => f.path);
  } },
  "large-attachment-scout": { command: "Find attachments larger than 10 MB", run: (app) => app.vault.getFiles().filter((f) => f.extension.toLowerCase() !== "md" && f.stat.size > 10485760).map((f) => `${f.path} (${(f.stat.size / 1048576).toFixed(1)} MB)`) },
  "heading-scout": { command: "Find notes without headings", run: (app) => app.vault.getMarkdownFiles().filter((f) => !app.metadataCache.getFileCache(f)?.headings?.length).map((f) => f.path) }
};
function reportText(id, results) {
  return results.length === 0 ? `${id}: no candidates found.` : `${id}: ${results.length} candidate(s).
${results.slice(0, 12).join("\n")}${results.length > 12 ? "\n\u2026and more." : ""}`;
}

// plugins/tag-case-scout/main.ts
var FreeScoutPlugin = class extends import_obsidian.Plugin {
  onload() {
    const scanner = SCANNERS["tag-case-scout"];
    this.addCommand({ id: "scan-tag-case-scout", name: scanner.command, callback: () => new import_obsidian.Notice(reportText("tag-case-scout", scanner.run(this.app)), 12e3) });
  }
};
