import test from "node:test";
import assert from "node:assert/strict";
import { DETAIL, detailPages, wrapText } from "../scripts/deck-layout.mjs";

test("wraps titles, blank lines, and unbroken words without ellipses", () => {
  const text = "Long title for a Roadmap item\n\nABCDEFGHIJK";
  assert.deepEqual(wrapText(text, line => line.length <= 8),
    ["Long", "title", "for a", "Roadmap", "item", "", "ABCDEFGH", "IJK"]);
});

test("paginates long Roadmap details without losing text or putting rows off-slide", () => {
  const description = Array.from({ length: 240 }, (_, index) => `detail${index}`).join(" ");
  const item = { title: "Complete title", description, gccNote: "GCC note", platforms: "Platforms: Web" };
  const pages = detailPages([item, { title: "Next item" }], line => line.length <= 60);
  const rows = pages.flat().filter(row => row.item === item);
  assert.ok(pages.length > 1);
  assert.equal(rows[0].continued, false);
  assert.ok(rows.slice(1).every(row => row.continued));
  assert.deepEqual(rows.flatMap(row => row.title), [item.title]);
  assert.equal(rows.flatMap(row => row.body).join(" "), `${description} GCC note Platforms: Web`);
  assert.ok(pages.every(page => page.reduce((height, row) => height + row.height, DETAIL.top) <= DETAIL.bottom + 1e-9));
  assert.equal(pages.at(-1).at(-1).item.title, "Next item");
});

test("keeps ordinary entries together and respects slide capacity", () => {
  const items = Array.from({ length: 10 }, (_, index) => ({ title: `Title ${index}`, description: "Full description" }));
  const pages = detailPages(items, () => true);
  assert.deepEqual(pages.map(page => page.length), [5, 5]);
  assert.deepEqual(pages.flat().map(row => row.item), items);
});
