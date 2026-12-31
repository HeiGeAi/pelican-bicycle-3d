# 鹈鹕骑行环岛

在浏览器里沿热带小岛骑行的 Three.js 演示。仓库也保留了一个独立的像素游戏静态副本，开发记录见[站点接入说明](docs/last-train-home-deployment.md)。

## 本地验证

在仓库根目录用 Node.js 22.12 或更高的兼容版本运行以下命令。

~~~sh
npm ci
npm test
npm run build
npm run preview -- --host 127.0.0.1
~~~

预览地址以终端输出为准。构建会在 dist 目录生成使用相对路径的文件，无需运行站点同步或部署脚本。

## 维护范围

骑行场景在 src 目录，另一款游戏的静态页面在 public/last-train-home 目录。测试覆盖环岛道路、骑行与跳跃，以及像素游戏的逻辑。画面和交互可通过本地预览检查。

## 来源和授权状态

骑行项目来自 [hencter/pelican-bicycle-3d](https://github.com/hencter/pelican-bicycle-3d)。上游快照没有声明全仓许可证。本分支保留原有权利归属，没有新增许可。详见[来源及授权说明](LICENSE)。
