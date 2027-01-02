// check-book.mjs and the assumption status. Run from the repo root: node --test tests/branding/
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parseBrand } from "../../plugins/branding/scripts/brand.mjs";
import { checkBook } from "../../plugins/branding/scripts/check-book.mjs";
import { FIXTURE } from "./brand.test.mjs";

const good = fs.readFileSync(FIXTURE, "utf8");
const approveAll = (t) => t.replace(/\[draft\]/g, "[approved]").replace("status: draft", "status: approved");
const withRule = (line) => parseBrand(good.replace("## Rules\n", `## Rules\n\n- D99 [draft] ${line}\n`)).brand;
const found = (brand, options) => checkBook(brand, options).filter((f) => f.n === 99).map((f) => f.message);

test("quoted copy is counted, the rule around it is not", () => {
  const brand = withRule('Every page of this brand ends with the line "Repair it first and only then think of buying!" in Ink.');
  assert.equal(found(brand, { maxWords: 8 }).length, 1);
  assert.equal(found(brand, { noExclamation: true }).length, 1);
  assert.equal(found(brand, { never: ["buying"] }).length, 1);
  assert.deepEqual(found(brand, { never: ["page"] }), []);
  assert.deepEqual(found(brand, { never: ["buying"], skip: [99] }), []);
});

test("an apostrophe is no quote", () => {
  assert.deepEqual(found(withRule("The shop's door isn't ever painted."), { never: ["door"] }), []);
});

test("a colour outside the palette is a finding", () => {
  assert.equal(found(withRule("The van is #123456."), {}).length, 1);
});

test("an assumption counts as approved, and its confirmation raises no version", () => {
  const assumed = approveAll(good).replace("[approved]", "[assumption]");
  assert.deepEqual(parseBrand(assumed).errors, []);
  const confirmed = approveAll(good).replace("## Changes\n", "## Changes\n\n- confirmed (2027-01-02): D1 asked ten customers\n");
  assert.deepEqual(parseBrand(confirmed).errors, []);
  assert.ok(parseBrand(confirmed.replace("D1 asked", "asked")).errors.length);
  assert.ok(parseBrand(good.replace("[draft]", "[assumption]").replace("status: draft", "status: approved")).errors.length);
});
