# Runtime Benchmarks

Measured locally with `make bench` (`node tools/bench_runtime.mjs`) on **Node.js v24.23.0 (linux/x64)** using zero external dependencies.

| Benchmark | Iterations | Total Time | Throughput |
|-----------|-----------:|-----------:|-----------:|
| `economy.rewardParts` | 200,000 | 424.49 ms | **471,150 ops/s** |
| `lifecycle.obstacles_cached` | 200,000 | 51.98 ms | **3,847,710 ops/s** |
| `lifecycle.obstacles_stage_switch` | 100,000 | 45.86 ms | **2,180,369 ops/s** |
| `lifecycle.stageProfile` | 200,000 | 23.88 ms | **8,373,655 ops/s** |
| `content.runHooks_dispatch` | 100,000 | 26.42 ms | **3,785,500 ops/s** |

## Reproduce

```bash
make check
make bench
```
