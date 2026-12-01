# Sakurayo ZombieTide Architecture

`sakurayo-zombietide` is an offline-first mobile action-roguelite built as a zero-dependency HTML5 Canvas game with a modular runtime layer, an API v2 content-pack extension host, an automated Image2 sprite/atlas pipeline, and an Android WebView packaging wrapper.

## System Architecture

```mermaid
flowchart TB
    subgraph Core["Single-File Core & Runtime (src/)"]
        HTML["src/index.html\n(Canvas 2D Game Loop / Combat / UI / LocalStorage V3)"]
        ECO["src/runtime/sakurayo-economy.js\n(Wallet Advice, First-Clear Rewards, Tab Routing)"]
        LIF["src/runtime/sakurayo-lifecycle.js\n(Stage Profiles, Obstacle Cache, Spawn Pacing)"]
        CUT["src/runtime/sakurayo-cutscene.js\n(Story Beat & Transition Director)"]
        EXT["src/runtime/sakurayo-content-runtime.js\n(Extension API v2, Dep Sort, Save Migration, Hook Guard)"]
    end

    subgraph Packs["Modular Content Packs (src/content/)"]
        MAN["extensions.manifest.js"]
        P1["official.framework-example"]
        P2["official.story-exploration"]
        P3["official.feedback"]
        P4["official.modkit-addon"]
        P5["official.maingod-void"]
    end

    subgraph Pipeline["Asset & Build Tooling (tools/ & android-app/)"]
        IMG2["tools/image2/*\n(Costume/Combat Atlas -> 168 WebP Assets / 24 Sets)"]
        BLD["tools/build_game.py\n(Offline Single-HTML Packager)"]
        APK["android-app/\n(Gradle WebView APK Wrapper)"]
    end

    subgraph QA["Verification Gates (Makefile)"]
        SC["tools/static_check.py + node --check"]
        CP["tools/check_content_packs.py"]
        CA["tests/check_costume_assets.py"]
        UT["tests/runtime_unit.test.mjs (Zero-Playwright Node VM)"]
        PW["tests/browser_smoke.mjs & framework_smoke.mjs"]
    end

    HTML --> ECO & LIF & CUT & EXT
    MAN --> EXT
    P1 & P2 & P3 & P4 & P5 --> EXT
    IMG2 --> HTML
    HTML --> BLD --> APK
    SC & CP & CA & UT & PW -.-> Core
```

## Key Engineering Guarantees

1. **Extension Isolation & Prototype-Pollution Safety**: `SakurayoContent` enforces strict pack/entry ID regexes, topological dependency ordering, guarded hook dispatch (exceptions are captured into `errors()` without crashing the render loop), and strips `__proto__` / `constructor` / `prototype` during recursive save migrations.
2. **Offline Single-Command QA (`make check`)**: Validates all 16 core HTML symbols, syntax-checks extracted inline JavaScript via `node --check`, verifies all 6 content packs and 168 WebP costume assets across 24 sets, and runs headless Node VM unit tests (`tests/runtime_unit.test.mjs`) with zero external dependencies.
