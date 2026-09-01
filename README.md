# 樱夜·尸潮

离线运行的横屏肉鸽射击游戏，提供 Android 安装包和本地 HTML 版本。当前玩家发布线为 **v4.4.6**。

[下载 v4.4.6](https://github.com/h1neolzr7f/sakurayo-zombietide/releases/tag/v4.4.6) · [玩法说明](docs/user-guide.md) · [更新记录](CHANGELOG.md) · [参与贡献](CONTRIBUTING.md)

![v4.4.6 玩家版首页](docs/screenshots/player-home.png)

> 截图由本仓库当前 `main` 源码以测试模式在本地浏览器启动后采集。没有载入私人存档，也没有连接网络服务。

## 仓库定位

这是面向玩家与稳定发布的仓库：

- 三名角色，各自有不同的远程或近战攻击循环；
- 四章剧情、Boss 多阶段和主神空间；
- 14 个基础职业、28 条转职、跨职融合与三相飞升；
- 本地存档，键名为 `sakurayoV3`；
- 无账号、广告或运行时 CDN 依赖。

正在开发但尚未并入玩家发布线的 **v4.6.0** 位于 [sakurayo-v46-handoff](https://github.com/h1neolzr7f/sakurayo-v46-handoff)。开发仓不是稳定下载入口，也不能覆盖本仓库的 Release 版本说明。

## 安装与运行

### Android

从 [v4.4.6 Release](https://github.com/h1neolzr7f/sakurayo-zombietide/releases/tag/v4.4.6) 下载 `Sakurayo-ZombieTide-v4.4.6-android.apk`，并使用 Release 页面提供的 SHA-256 校验后侧载安装。签名密钥与 APK 不在 git 源码中。

### 本地 HTML

```powershell
git clone https://github.com/h1neolzr7f/sakurayo-zombietide.git
cd sakurayo-zombietide
python -m http.server 8000
```

浏览器打开 `http://127.0.0.1:8000/src/index.html`。进度保存在当前浏览器的 `localStorage`；清理站点数据会删除本地存档。

## 维护与测试

```powershell
powershell -File tools/verify.ps1
```

完整本地验证包含静态检查、JavaScript 语法、扩展框架冒烟和真实浏览器冒烟。当前 GitHub Actions 的 `verify.yml` 只执行静态检查与语法检查，不能等同于完整浏览器回归。

本次整理实际完成了静态检查、语法检查、扩展框架 8 项冒烟，并在真实浏览器中启动当前源码采集首页截图。范围和结果见 [docs/VALIDATION.md](docs/VALIDATION.md)。

## 项目结构

```text
src/index.html                    游戏入口
src/runtime/                      生命周期、过场、经济与内容运行时
src/content/packs/                内容包
android-app/                      Android WebView 外壳与同步资源
tests/                            框架与浏览器冒烟
tools/                            静态检查、同步与构建脚本
docs/                             玩法、维护与素材说明
```

Android Release 构建需要 JDK、Android SDK 和维护者自己的签名配置。仓库通过 `.gitignore` 排除密钥、`local.properties` 和构建产物。

## 存档与隐私

- 游戏不需要账号，默认不上传存档。
- 不要在 Issue 中粘贴完整存档、签名密钥或本机绝对路径。
- 升级必须继续兼容 `sakurayoV3`，缺字段应迁移补齐，不能主动清档。

## 许可证与素材

代码按 [MIT License](LICENSE) 发布。第三方反馈素材及其许可见 [docs/THIRD_PARTY_ASSETS.md](docs/THIRD_PARTY_ASSETS.md)。图片与音频的再分发还应遵守对应素材说明；MIT 许可证本身不授予商标、签名密钥或第三方素材权利。
