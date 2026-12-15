import { test } from "node:test";
import assert from "node:assert/strict";
import { setLangForTests } from "./lang.ts";
import { parts } from "./pt/index.ts";
import { ptOf, tx, missing, fill } from "./t.ts";
import { extract } from "../../scripts/i18n-extract.ts";
import { findPatterns } from "../data/patterns.ts";
import { findJourneys } from "../data/journeys.ts";
import { findAssets } from "../data/ai.ts";

setLangForTests("pt");

/** The source files whose text is translated so far (handoff 17 parts). Part 4 makes this every file. */
// Part 4: every file. The agent story is left to the crawl, since its session lines stay in English on purpose.
export const DONE = ["src/"];
const SKIP = ["src/agent/story"];

test("every piece of text in the translated files has Portuguese, so no page mixes the two", () => {
  const miss = [...new Set(extract().filter((f) => f.kind !== "tpl" && f.kind !== "jsxpart" && DONE.some((d) => f.file.includes(d)) && !SKIP.some((d) => f.file.includes(d))).map((f) => f.text))].filter((s) => ptOf(s) === undefined);
  assert.deepEqual(miss, []);
});

test("the Portuguese follows the copy rules", () => {
  for (const [part, dict] of Object.entries(parts)) for (const [en, pt] of Object.entries(dict)) {
    assert.ok(pt.trim().length > 0, `${part}: empty for ${en}`);
    // A "don't" example may quote bad copy on purpose, so only what the English avoids is checked.
    if (!en.includes("—")) assert.ok(!pt.includes("—"), `${part}: em dash in ${pt}`);
    if (!en.includes("!")) assert.ok(!pt.includes("!"), `${part}: exclamation mark in ${pt}`);
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    assert.equal(ph(pt), ph(en), `${part}: placeholders differ in ${en}`);
  }
});

test("patterns translate numbers, names and typed text, and a missing string is reported, never silent", () => {
  assert.equal(tx("3 waiting on you"), "3 esperando por você");
  assert.equal(tx("Ask Gloo about “zzz”"), "Perguntar à Gloo sobre “zzz”");
  assert.equal(tx("  Overview "), "  Visão geral ");
  assert.equal(tx("Changing your name is not designed yet"), "Mudar seu nome fica para depois no protótipo");
  assert.equal(tx("Ana Lima"), "Ana Lima");
  assert.equal(tx("limao.500"), "limao.500");
  assert.equal(ptOf("Zzzq."), undefined);
  // A lower case piece inside a sentence reads as its capitalised entry; a lower case sentence alone does not.
  assert.equal(tx("Dialog uses Button for its confirm and cancel actions, 2 times."), "Dialog usa Button para as ações de confirmar e cancelar, 2 vezes.");
  assert.equal(ptOf("its confirm and cancel actions"), undefined);
  assert.equal(tx("A sentence nobody wrote down"), "A sentence nobody wrote down");
  assert.ok(missing.has("A sentence nobody wrote down"));
});

test("list filters find what the page shows in Portuguese, with or without accents", () => {
  const names = (gs: { items: { name: string }[] }[]) => gs.flatMap((g) => g.items.map((i) => i.name));
  assert.ok(names(findPatterns("sacola")).includes("Bag"));
  assert.ok(names(findPatterns("formulario de endereco")).includes("Address form"));
  assert.ok(names(findPatterns("Bag")).includes("Bag"));
  assert.ok(findJourneys("da busca à sacola").some((j) => j.name === "From search to bag"));
  assert.ok(names(findAssets("revisar")).includes("Review a screen"));
});

test("a preposition before a placeholder contracts with the article that starts its value", () => {
  assert.equal(fill("Aos cuidados de {a}.", { a: "o time da Loja" }), "Aos cuidados do time da Loja.");
  assert.equal(fill("Em {a}, {b}", { a: "a variação clara", b: "x" }), "Na variação clara, x");
  assert.equal(fill("usado por {a} e em {b}", { a: "os agentes", b: "as telas" }), "usado pelos agentes e nas telas");
  assert.equal(fill("Quase igual a {a}", { a: "o vermelho" }), "Quase igual ao vermelho");
  assert.equal(fill("de {a}", { a: "Roda" }), "de Roda");
  assert.equal(fill("{a} de {n}", { a: "Passo", n: "3" }), "Passo de 3");
});
