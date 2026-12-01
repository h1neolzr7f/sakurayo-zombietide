import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadRuntime(relPath, extraGlobals = {}) {
  const code = fs.readFileSync(path.join(ROOT, relPath), "utf8");
  const sandbox = {
    console,
    Math,
    Date,
    Number,
    String,
    Array,
    Object,
    JSON,
    Error,
    RegExp,
    ...extraGlobals,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: relPath });
  return sandbox;
}

test("SakurayoEconomy: recommendations, affordability & reward breakdown", () => {
  const { SakurayoEconomy: eco } = loadRuntime("src/runtime/sakurayo-economy.js");
  assert.equal(eco.recommend("rion").starterId, "flow");
  assert.equal(eco.recommend("aya").itemId, "whetstone");
  assert.equal(eco.recommend("sayo").starterId, "assault");

  assert.equal(eco.affordLabel(65, 100, "", ""), "🌸 65");
  assert.equal(eco.affordLabel(65, 40, "", ""), "还差 🌸 25");
  assert.equal(eco.affordLabel(65, 0, "已拥有", ""), "已拥有");

  const firstClear = eco.rewardParts(100, 5, 3, true, 50, false);
  assert.equal(firstClear.killPay, 32);
  assert.equal(firstClear.levelPay, 15);
  assert.equal(firstClear.elitePay, 12);
  assert.equal(firstClear.stagePay, 50);
  assert.equal(firstClear.firstClear, eco.firstClearBonus);
  assert.equal(firstClear.total, 32 + 15 + 12 + 50 + eco.firstClearBonus);

  const repeatClear = eco.rewardParts(100, 5, 3, true, 50, true);
  assert.equal(repeatClear.firstClear, 0);
  assert.equal(repeatClear.total, firstClear.total - eco.firstClearBonus);

  // Clamps invalid / negative inputs safely
  const clamped = eco.rewardParts(-10, Number.NaN, -5, false, 999, false);
  assert.equal(clamped.total, 0);
});

test("SakurayoLifecycle: stage profiles, obstacle cache & early chapter 1 rules", () => {
  const { SakurayoLifecycle: lc } = loadRuntime("src/runtime/sakurayo-lifecycle.js");
  const s1 = lc.stageProfile(1);
  assert.equal(s1.ground, "torii");
  assert.equal(lc.stageProfile(2).ground, "neon");
  assert.equal(lc.stageProfile(3).ground, "swords");
  assert.equal(lc.stageProfile(4).ground, "mirror");

  const mgFloor4 = lc.stageProfile(1, { mainGod: true, floor: 4 });
  assert.equal(mgFloor4.mainGod, true);
  assert.equal(mgFloor4.hue, 18);

  const w1 = { stageId: 1, floor: 0, W: 430, H: 932, runTime: 5, mainGod: false, bossBorn: false };
  const obsA = lc.obstacles(w1);
  const obsB = lc.obstacles(w1);
  assert.strictEqual(obsA, obsB, "identical stage key should hit obstacle cache");
  assert.equal(obsA.length, 3);
  assert.equal(obsA[0].kind, "torii");

  const w2 = { ...w1, stageId: 2 };
  const obs2 = lc.obstacles(w2);
  assert.equal(obs2.length, 2);
  assert.equal(obs2[0].kind, "vehicle");

  const snap = lc.snapshot(w1);
  assert.equal(snap.earlyWindow, true);
  assert.equal(snap.obstacleCount, 3);
});

test("SakurayoContent: pack registration, dependency sorting, prototype-pollution guard & hook isolation", () => {
  const { SakurayoContent: content } = loadRuntime("src/runtime/sakurayo-content-runtime.js");
  assert.equal(content.apiVersion, 2);

  content.register({
    id: "test.base-pack",
    version: 1,
    apiVersion: 2,
    title: "Base Pack",
    saveDefaults: { safe: true, nested: { a: 1 } },
  });

  content.register({
    id: "test.child-pack",
    version: 1,
    apiVersion: 2,
    title: "Child Pack",
    dependencies: [{ id: "test.base-pack", minVersion: 1 }],
  });

  content.hook("combat:after-update", () => 42, "test.base-pack");
  content.hook("combat:after-update", () => {
    throw new Error("boom");
  }, "test.child-pack");

  // Invalid ID must be rejected gracefully into errors list
  content.register({ id: "INVALID ID!", version: 1, apiVersion: 2, title: "Bad" });

  const packs = content.packs();
  assert.equal(packs.length, 2);
  assert.equal(packs[0].id, "test.base-pack");
  assert.equal(packs[1].id, "test.child-pack");
  assert.equal(packs.every((p) => p.enabled), true);

  // Prototype pollution guard during save migration
  const hostile = JSON.parse('{"extensions":{"test.base-pack":{"__version":1,"data":{"__proto__":{"polluted":true},"nested":{"b":2}}}}}');
  const migrated = content.migrateSave(hostile);
  assert.equal(({}).polluted, undefined);
  assert.equal(migrated.extensions["test.base-pack"].data.nested.a, 1);
  assert.equal(migrated.extensions["test.base-pack"].data.nested.b, 2);

  // Hook error isolation: throwing hook is caught and recorded without crashing caller
  const errBefore = content.errors().length;
  content.runHooks("combat:after-update", {});
  assert.equal(content.errors().length, errBefore + 1);
});
