# 构建与发布

鲜存站部署到 `J-Ruan/share-fridge` 仓库的 GitHub Pages。Vite 在构建时为静态资源 URL 加上 `/share-fridge/` 前缀。HashRouter 将学生端和管理后台的路径放在井号后，直接打开或刷新时，GitHub Pages 会返回同一个入口文件。[公开站点](https://j-ruan.github.io/share-fridge/)

| 入口 | 公开地址 |
| --- | --- |
| 首页 | [鲜存站](https://j-ruan.github.io/share-fridge/) |
| 学生端 | [预约冰箱](https://j-ruan.github.io/share-fridge/#/experience) |
| 管理后台 | [运营管理](https://j-ruan.github.io/share-fridge/#/admin) |

## 本地检查

发布工作流使用 Node.js 24 和仓库中的 `package-lock.json`。项目最低支持 Node.js 22.12。在仓库根目录运行以下命令。

```bash
npm ci
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
```

在预览服务器打开 `/share-fridge/`，再直接进入 `/share-fridge/#/experience` 和 `/share-fridge/#/admin` 并刷新。在同一浏览器打开学生端和管理后台两个标签页，预约冷藏格 2 小时，确认存放并取出。检查后台订单从待存放更新至已完成，确认格口释放且累计模拟收入增加 2 元。

## 发布与验证

1. 仓库的 **Settings → Pages → Build and deployment → Source** 使用 **GitHub Actions**。若在新仓库配置发布，请由具有仓库管理权限的维护者设置此项。若 `github-pages` 环境设有发布分支保护，请确认允许 `main` 部署。
2. 推送到 `main` 会触发部署。也可以从 **Actions → Deploy to GitHub Pages → Run workflow** 选择 `main` 并启动运行。[发布工作流](../.github/workflows/deploy.yml)
3. 在运行详情中检查 `build` 和 `deploy` 两个作业。`build` 安装锁定依赖并运行类型检查、ESLint、Vitest 和 Vite 构建，再读取 Pages 配置并上传 `dist/`。`deploy` 使用作业的 `pages: write` 和 `id-token: write` 权限发布本次产物。[GitHub Pages 工作流说明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
4. `Check published site` 从公开 HTTPS 地址检查首页标题、构建生成的入口脚本和 SVG 网站图标。点击 `github-pages` 环境链接，打开并刷新三个入口，按本地检查步骤核对预约与后台联动。每次运行和部署记录都标明对应提交。

## 排查与回退

| 现象 | 核对步骤 |
| --- | --- |
| 类型检查、测试或构建失败 | 打开第一个失败步骤，使用相同锁文件和 Node.js 24 在本地重现，再提交修复 |
| `Configure Pages` 报站点缺失 | 检查 Pages 是否已启用，确认发布来源为 GitHub Actions |
| 部署等待审核、被拒绝或报 403 | 检查运行分支、`github-pages` 环境保护规则和部署作业的 Pages 与 OIDC 权限 |
| 首页或静态资源报 404 | 核对环境链接、仓库名、Vite 的 `base` 和上传产物根目录中的 `index.html` |
| 分享链接后看不到同一订单 | 演示状态保存在当前浏览器的网站来源下。在同一浏览器配置中对同一网址打开两个标签页可演示联动 |

回退时，在 `main` 上以新提交还原有问题的更改。工作流会重新检查和部署。完成后从 `github-pages` 环境链接复查三个入口，并确认部署记录中的提交对应本次回退。
