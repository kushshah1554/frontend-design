// node scripts/check-kit.mjs: checks the prices of the kit page
import assert from "node:assert/strict";
import { euro, price, toInitials } from "../src/lib/kit.ts";

assert.deepEqual(price(200, false), { each: 890, sum: 178000, saved: 0, total: 178000, deposit: 89000 });
assert.deepEqual([99, 100, 199, 200, 299, 300, 1000].map((n) => price(n, false).each), [990, 990, 990, 890, 890, 790, 790]);
assert.deepEqual(price(101, true), { each: 990, sum: 99990, saved: 5000, total: 94990, deposit: 47495 });
assert.equal(price(0, true).total, 0);
assert.equal(euro(178000), "€1,780.00");
assert.deepEqual(["a w", "3x", "straße", "ß", ""].map(toInitials), ["AW", "X", "ST", "SS", ""]);
console.log("kit prices ok");
