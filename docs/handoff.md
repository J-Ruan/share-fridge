# 鲜存站交付与维护

## 开发入口

使用 Node.js 22.12 或更高版本。在仓库根目录运行 `npm ci` 和 `npm run dev`，访问 `/share-fridge/`。使用 `npm run typecheck`、`npm run lint`、`npm run test` 和 `npm run build` 检查改动。用 `npm run preview` 验证 `dist/` 输出。

| 目录或文件 | 职责 |
| --- | --- |
| `src/pages/` | 首页、学生端、管理后台 |
| `src/features/showcase/` | 首页内容组件、图表、对比表和独立测算模型 |
| `src/layouts/`、`src/components/` | 玻璃导航、响应式菜单与原生对话框 |
| `src/styles/base.css` | 共享令牌、玻璃降级、交互与减少动态效果规则 |
| `src/styles/`、`src/features/` | 全站视觉基础和各端业务组件 |
| `src/store/types.ts`、`data.ts` | v1 类型和虚拟校园的初始化数据 |
| `src/store/actions.ts` | 预约、存放、取货、维护、重置等业务操作 |
| `src/store/persistence.ts`、`validation.ts` | 持久化、订阅、跨页签写入协调和数据校验 |
| `src/store/pricing.ts`、`analytics.ts` | 统一计费、统计和模拟测温 |
| `src/tests/`、相邻的 `*.test.ts(x)` | 跨路由流程、业务规则和页面交互测试 |

## 数据约定

LocalStorage 键为 `xiancunzhan.demo.v1`，快照包含 `version`、`fridges`、`slots` 和 `orders`。同一页面用自定义事件通知更新，其他标签页用浏览器 `storage` 事件更新。业务写入先获取 Web Locks，缺少 Web Locks 时使用 IndexedDB 事务协调。IndexedDB 仅用于协调并发，业务快照保存在 LocalStorage。缺少两个协调 API 的上下文只能保证单页面写入顺序。

订单状态按「待存放 → 存放中 → 已完成」推进，待存放订单可以取消。订单完成时按预订时长结算，运营统计只将已完成订单计入收入。单格维护检查关联订单。整机维护保留已存在的订单，格口在对应订单结束后继续保持维护。模拟温度异常暂停该设备两个温区的新预约，已存放订单可以取出。可选的 `anomalyStartedAt` 记录活跃异常的开始时间，旧版 v1 快照可以继续读取。演示控制可重置数据或清空订单，操作前会确认。

## 第二阶段内容维护

首页由 `src/pages/Home.tsx` 组装。`src/pages/Project.tsx` 提供独立的项目资料页面，旧首页的调研、预算与运营规划链接会跳转到资料页的对应章节。问卷百分比、样本量、预算明细和情景假设统一维护在 `src/features/showcase/projectModel.ts`。资料页测算只读取现有费率，经营后台从 LocalStorage 里的模拟订单统计。财务口径调整时应同步核对文档与测试。

## 第三阶段视觉维护

使用共用颜色、间距、圆角、阴影与动效令牌。玻璃样式只应用于导航、对话框和少量浮层。首页、学生端与后台的专用布局继续由各自样式文件维护。页面优先复用已有组件和本地产品图。

## 发布维护

`main` 更新会触发 Pages 工作流。发布作业使用 `github-pages` 环境，完成后在公开 HTTPS 地址检查首页、入口脚本和图标。工作流的运行记录保留每次发布对应的提交。调整路径时保持 Vite 的 `/share-fridge/` 基础路径与 HashRouter 一致，并刷新首页、项目资料、学生端和管理后台进行检查。

后续浏览器回归优先覆盖真实 iOS Safari、Android Chrome 和桌面 Firefox，再与 Chromium 的模拟移动视口结果对照。修改预约、维护或损坏数据恢复时，使用两个标签页确认另一端能立即看到更新。

[实现和验证记录](implementation-status.md) · [产品设计](product-design.md) · [财务测算假设](financial-assumptions.md) · [视觉规范](ui-guidelines.md) · [部署与回退](deployment.md)
