# 鲜存站 · XianCunZhan

让每一份新鲜，都有妥善的归处。

鲜存站是面向课程老师和项目评委的校园共享冰箱原型。首页展示服务方案、模拟市场调研、定性竞品比较、商业测算和运营规划。以虚拟的星河大学为场景，学生可以预约冷藏或冷冻储物格，管理员可以在另一标签页查看订单和管理格口。

## 运行

使用 Node.js 22.12 或更高版本。

```bash
npm ci
npm run dev
```

在终端给出的地址访问 `/share-fridge/`。学生端路径为 `/share-fridge/#/experience`，管理后台路径为 `/share-fridge/#/admin`。

## 检查

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
```

生产文件输出到 `dist/`。启动预览后也从 `/share-fridge/` 进入。

## 演示

在同一浏览器打开两个标签页，分别进入学生端和管理后台。预约冷藏格 2 小时，后台会显示待存放订单。学生确认存放并取出后，订单完成，格口释放，累计模拟收入增加 2 元。后台将空闲格设为维护后，学生端会禁用预约。

设备、订单、温度和收入都来自模拟数据。状态保存于当前浏览器和网站来源的 LocalStorage。原型没有账户、真实支付或硬件连接。

- [实现状态](docs/implementation-status.md)
- [开发交接](docs/handoff.md)
- [产品设计](docs/product-design.md)
- [财务测算假设](docs/financial-assumptions.md)
- [视觉规范](docs/ui-guidelines.md)
