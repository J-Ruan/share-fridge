# 鲜存站 · XianCunZhan

让每一份新鲜，都有妥善的归处。

鲜存站是面向课程老师和项目评委的校园共享冰箱演示项目。3 个校园演示点位共设 60 个格口。学生可以按小时预约冷藏或冷冻，管理员可以在另一标签页查看模拟订单、维护格口和核对经营数据。

## 页面入口

| 页面 | GitHub Pages 路径 | 功能 |
| --- | --- | --- |
| 首页 | [项目展示](https://j-ruan.github.io/share-fridge/) | 冰箱示意、三步使用流程和预约入口 |
| 项目资料 | [项目资料](https://j-ruan.github.io/share-fridge/#/project) | 项目背景、设备规格、模拟调研、预算与运营规划 |
| 学生端 | [预约体验](https://j-ruan.github.io/share-fridge/#/experience) | 按温区看各点位余量、选格、估价、预约、存放、取出和查看订单 |
| 管理后台 | [运营总览](https://j-ruan.github.io/share-fridge/#/admin) | 订单和格口管理、模拟温度异常及复检、经营统计、JSON 导出和重置 |

## 技术栈

React 19、TypeScript、Vite、Tailwind CSS、React Router 的 HashRouter、Lucide React、LocalStorage。交互测试使用 Vitest 和 React Testing Library。

## 本地运行

使用 Node.js 22.12 或更高版本。部署工作流使用 Node.js 24。

```bash
npm ci
npm run dev
```

从终端显示的服务器地址进入 `/share-fridge/`。

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
```

Vite 将生产静态文件生成到 `dist/`。预览也从 `/share-fridge/` 进入。

## GitHub Pages

推送到 `main` 触发部署。工作流安装锁定的依赖、执行类型检查和 ESLint、运行测试、构建并上传 `dist/`。仓库的 Pages 来源设为 **GitHub Actions**。工作流完成后可从运行记录查看发布结果。[部署与故障排查](docs/deployment.md)

## 数据与限制

设备、订单、温度、调研和经营数据均为模拟。首页财务预测按公开的假设计算，后台营业额按演示中已完成的订单计算。[财务测算假设](docs/financial-assumptions.md)

演示状态保存为 `xiancunzhan.demo.v1`，同一浏览器、同一网站来源的多个标签页共享数据，刷新后继续保留。浏览器配置、设备、域名或端口不同会使用独立快照。清除站点数据会恢复初始演示。管理员可在「演示控制」下载 JSON 数据快照或重置。

在同一浏览器打开学生端与后台，在学生端预约冷藏格 2 小时。后台出现待存放订单。确认存放并取出后，格口释放，累计模拟收入增加 2 元。管理端将空闲格设为维护后，学生端会禁用预约。

点位、后台模块和订单详情支持直接访问与刷新恢复。订单链接需要当前浏览器已有对应的模拟订单。后台触发模拟温度异常后，该设备的两个温区暂停新预约，已存放订单仍可取出。完成模拟复检后恢复预约，独立维护的储物格仍保持维护状态。

演示不包含账户、真实支付、云端共享数据库或硬件连接。校园授权和实际运营不在本项目范围内。

[实现状态](docs/implementation-status.md) · [开发交接](docs/handoff.md) · [产品设计](docs/product-design.md) · [视觉规范](docs/ui-guidelines.md)
