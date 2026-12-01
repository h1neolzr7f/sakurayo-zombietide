#!/usr/bin/env node
/**
 * Reproducible zero-dependency Node.js microbenchmark for Sakurayo ZombieTide runtime modules.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadRuntime(relPath) {
  const code = fs.readFileSync(path.join(ROOT, relPath), "utf8");
  const sandbox = { console, Math, Date, Number, String, Array, Object, JSON, Error, RegExp };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: relPath });
  return sandbox;
}

function bench(name, iterations, fn) {
  for (let i = 0; i < Math.min(2000, iterations); i++) fn(i);
  const t0 = performance.now();
  for (let i = 0; i < iterations; i++) fn(i);
  const ms = performance.now() - t0;
  return {
    name,
    iterations,
    total_ms: Number(ms.toFixed(2)),
    ops_per_sec: Math.round((iterations / ms) * 1000),
  };
}

const { SakurayoEconomy: eco } = loadRuntime("src/runtime/sakurayo-economy.js");
const { SakurayoLifecycle: lc } = loadRuntime("src/runtime/sakurayo-lifecycle.js");
const { SakurayoContent: content } = loadRuntime("src/runtime/sakurayo-content-runtime.js");

content.register({
  id: "bench.pack",
  version: 1,
  apiVersion: 2,
  title: "Bench Pack",
});
content.hook("combat:after-update", (payload) => payload.dt * 2, "bench.pack");
content.finalize();

const worldHot = { stageId: 1, floor: 0, W: 430, H: 932, runTime: 10 };
const worldsCold = [1, 2, 3, 4].map((stageId) => ({ stageId, floor: 0, W: 430, H: 932, runTime: 10 }));

const results = {
  runtime: `Node.js ${process.version} (${process.platform}/${process.arch})`,
  benchmarks: [
    bench("economy.rewardParts", 200000, (i) => eco.rewardParts(80 + (i & 63), 6, 4, true, 50, (i & 1) === 0)),
    bench("lifecycle.obstacles_cached", 200000, () => lc.obstacles(worldHot)),
    bench("lifecycle.obstacles_stage_switch", 100000, (i) => lc.obstacles(worldsCold[i & 3])),
    bench("lifecycle.stageProfile", 200000, (i) => lc.stageProfile((i & 3) + 1, { mainGod: (i & 7) === 0, floor: i & 15 })),
    bench("content.runHooks_dispatch", 100000, () => content.runHooks("combat:after-update", { dt: 0.016 })),
  ],
};

console.log(JSON.stringify(results, null, 2));
