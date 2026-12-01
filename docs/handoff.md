# 鲜存站第一阶段交接

## 开发入口

使用 Node.js 22.12 或更高版本。在仓库根目录运行 `npm ci` 和 `npm run dev`，访问 `/share-fridge/`。使用 `npm run typecheck`、`npm run lint`、`npm run test` 和 `npm run build` 检查改动。用 `npm run preview` 验证 `dist/` 输出。

| 目录或文件 | 职责 |
| --- | --- |
| `src/pages/` | 首页、学生端、管理后台 |
| `src/layouts/`、`src/components/` | 公共导航与原生对话框 |
| `src/styles/`、`src/features/` | 全站视觉基础和各端业务组件 |
| `src/store/types.ts`、`data.ts` | v1 类型和虚拟校园的初始化数据 |
| `src/store/actions.ts` | 预约、存放、取货、维护、重置等业务操作 |
| `src/store/persistence.ts`、`validation.ts` | 持久化、订阅、跨页签写入协调和数据校验 |
| `src/store/pricing.ts`、`analytics.ts` | 统一计费、统计和模拟测温 |
| `src/tests/`、相邻的 `*.test.ts(x)` | 跨路由流程、业务规则和页面交互测试 |

## 数据约定

LocalStorage 键为 `xiancunzhan.demo.v1`，快照包含 `version`、`fridges`、`slots` 和 `orders`。同一页面用自定义事件通知更新，其他标签页用浏览器 `storage` 事件更新。业务写入先获取 Web Locks，缺少 Web Locks 时使用 IndexedDB 事务协调。IndexedDB 仅用于协调并发，业务快照保存在 LocalStorage。缺少两个协调 API 的上下文只能保证单页面写入顺序。

订单状态按「待存放 → 存放中 → 已完成」推进，待存放订单可以取消。订单完成时按预订时长结算，运营统计只将已完成订单计入收入。单格维护检查关联订单。整机维护保留已存在的订单，格口在对应订单结束后继续保持维护。演示控制可重置数据或清空订单，操作前会确认。

## 第二阶段建议

- 在三个现有路由和共享 Store 上升级首页视觉，补齐更完整的产品展示、项目背景及发展规划。
- 完善移动端细节、键盘可访问性和图表说明。保留模拟数据标识。
- 如果要加入市场假设和商业测算，使用独立的数据模型并标注假设来源，经营统计继续从模拟订单计算。
- 根据下一阶段指令确定发布安排。当前阶段保留静态子路径和 HashRouter，未配置自动部署。

[实现和验证记录](implementation-status.md)
