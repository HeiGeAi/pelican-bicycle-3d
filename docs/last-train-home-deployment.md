# 《末班车：下班生还》站点接入

本分支的 Pages 站点由 `HeiGeAi/pelican-bicycle-3d` 构建。上游仓库为 `hencter/pelican-bicycle-3d`。根页开场面板与骑行顶部均提供第三部入口，指向相对路径 `./last-train-home/`。同一路径在根域与 GitHub Pages 子路径下都可用。

游戏规则与可玩原型曾在独立的 last-train-home 目录中维护。本仓库的 `public/last-train-home/` 是已提交的静态发布副本。`assets-source/last-train-home/` 保存 10 张生成源 PNG，`scripts/build-last-train-art.mjs` 可用 `cwebp` 重建约 684 KB 的运行时 WebP。

通常在本仓库根目录运行 npm test 和 npm run build 即可，两者均使用随仓文件。仅当手上另有完整的原型源码且确实需要更新副本时，先备份本仓库的 public、assets-source、docs 和 tests 目录，再将原型根目录作为唯一参数传给 scripts/sync-last-train.mjs。该脚本会覆盖已有发布副本，不是构建前置步骤。

入口封面是为本项目生成的原创无字像素画，见 `public/last-train-home/cover.webp`。内置 `image_gen` 提示词：

> 16:9 hand-authored-looking pixel art game cover. An improvised commuter railcar travels toward the viewer through a dusty abandoned city at dusk, a few survivors on board, distinct zombie silhouettes approaching from both sides. Warm ochre sunset, deep charcoal, rusty copper and restrained teal lights. Keep the upper third uncluttered for HTML text. Original vehicle and characters, no text, logo, watermark, UI or copied screenshot composition.

生成源是 PNG，发布副本以 WebP 质量 78 编码，约 184 KB。封面既是站点入口素材，也用于游戏开场。游戏场景、车体、队员和感染者的生成规范及优化参数见 `docs/last-train-home-ART.md`。

本仓库在推送 `main` 时运行 GitHub Pages 工作流。用户给出的 `pelican-riding-bike.tongtianlu.cn` 是 EdgeOne Pages 域名；发布后必须单独读取该域的根页和 `last-train-home/` 路由，不能把 GitHub Actions 成功等同于 EdgeOne 域名已更新。
