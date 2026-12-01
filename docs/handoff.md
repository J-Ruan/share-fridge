# 鲜存站第三阶段交接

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

订单状态按「待存放 → 存放中 → 已完成」推进，待存放订单可以取消。订单完成时按预订时长结算，运营统计只将已完成订单计入收入。单格维护检查关联订单。整机维护保留已存在的订单，格口在对应订单结束后继续保持维护。演示控制可重置数据或清空订单，操作前会确认。

## 第二阶段内容维护

首页仍由 `src/pages/Home.tsx` 组装，原有入口及 `#service` 导航保留。问卷百分比与样本量、预算明细和情景假设统一维护在 `src/features/showcase/projectModel.ts`。首页测算只读取现有费率，经营后台继续从 LocalStorage 内的模拟订单统计。财务口径调整时应同步核对文档与测试。

## 第三阶段视觉维护

使用共用颜色、间距、圆角、阴影与动效令牌。玻璃样式只应用于导航、对话框和少量浮层。首页、学生端与后台的专用布局继续由各自样式文件维护。页面优先复用已有组件和本地产品图。

## 第四阶段待办

- 扩展浏览器回归矩阵，覆盖真实 iOS Safari、Android Chrome 和桌面 Chromium、Firefox、WebKit。验证键盘、减少动态效果、玻璃降级和低速网络。
- 对生产构建记录 Lighthouse 与 Web Vitals 基线，检查主线程时间、首屏图片、脚本分包、布局偏移及低端设备上玻璃模糊的开销。根据实测结果调整。
- 在仓库中确认 GitHub Pages 发布权限与部署来源，配置流水线并验证 `/share-fridge/` 下的静态资源、三个 HashRouter 入口和直接刷新。按发布检查结果记录公开地址与回滚方式。

[实现和验证记录](implementation-status.md) · [产品设计](product-design.md) · [财务测算假设](financial-assumptions.md) · [视觉规范](ui-guidelines.md)
