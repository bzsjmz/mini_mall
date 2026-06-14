# Mini Mall

Mini Mall 是一个用于学习与演示的微型全栈电商项目。项目采用 Next.js App Router
模块化单体架构，后续将逐步实现商品浏览、用户认证、购物车、订单、会员等级和后台管理。

> 当前状态：商品目录、公开商品 API、用户认证、购物车、结算、模拟支付、订单管理、心悦会员等级，以及后台商品、订单和分类管理已经实现。

## 技术栈

| 技术 | 版本 |
| --- | --- |
| Node.js | 22 LTS |
| pnpm | 11.6.0 |
| Next.js | 16.2.9 |
| React | 19.2.4 |
| TypeScript | 5.9.3 |
| Tailwind CSS | 4.3.1 |
| Prisma | 5.22.0 |
| SQLite | 由 Prisma SQLite Provider 管理 |

## 本地开发

环境要求：

- Node.js 22 LTS
- Corepack

```bash
corepack enable
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看项目。

常用命令：

```bash
pnpm dev
pnpm lint
pnpm typecheck
pnpm build
pnpm start
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

## 环境变量

复制 `.env.example` 为 `.env`，并按后续开发阶段填写实际配置。不要提交 `.env`
或本地 SQLite 数据库。

演示商品图片引用自 [Unsplash](https://unsplash.com/) 网络图片，运行页面时需要联网加载。

如需通过 seed 创建初始管理员，请在 `.env` 中设置 `ADMIN_EMAIL` 与
`ADMIN_PASSWORD`。普通注册用户始终创建为顾客角色。

## 目录结构

```text
mini-mall/
├─ prisma/           # 后续存放 Prisma schema、迁移与 seed
├─ public/           # 静态资源
├─ src/
│  ├─ app/           # Next.js 路由、布局与页面
│  ├─ features/      # 按业务领域组织的功能模块
│  └─ lib/           # 数据库、鉴权、金额与通用工具
├─ .env.example      # 环境变量示例
├─ AGENTS.md         # 多 Agent 协作规范
└─ package.json
```

## 开发路线

1. 项目框架与基础文档
2. Prisma 数据模型与基础数据（已完成商品与分类部分）
3. 用户注册、登录与权限控制（已完成注册、登录与退出）
4. 商品浏览、搜索和分类筛选（已完成）
5. 购物车、结算与模拟支付（已完成）
6. 订单、心悦会员等级与库存流程（已完成）
7. 后台商品、分类和订单管理（已完成）
8. 测试、体验完善与交付

## 协作约定

参与开发前请阅读 [AGENTS.md](./AGENTS.md)。每个阶段严格按任务范围实施，避免提前加入
尚未确认的功能。

购物车和订单模块的开发进度记录在 [TASKS.md](./TASKS.md)。

## 订单与会员

- 下单时保存商品名称、图片、单价和收货信息快照，并立即扣减库存。
- 待支付订单可由用户取消，超过 30 分钟会过期；取消或过期均恢复库存。
- 模拟支付成功后可由管理员发货，再由用户确认收货。
- 心悦等级根据累计成功支付金额计算：心悦一级满 ¥8,000，心悦二级满 ¥80,000，
  心悦三级满 ¥800,000；后续订单分别享受 9.8、9.5、9.2 折。

## 公开 API

- `GET /api/products?search=&category=&page=`：商品列表，每页 9 条。
- `GET /api/products/[id]`：商品详情及关联分类。
- `GET /api/categories`：分类列表及每个分类下的已上架商品数量。
- `GET /api/cart`：获取当前登录用户购物车。
- `POST /api/cart`：加入购物车。
- `PUT /api/cart/[id]`：修改当前用户购物车项数量。
- `DELETE /api/cart/[id]`：删除当前用户购物车项。

## 后台 API

以下接口均要求当前登录用户具有 `ADMIN` 角色：

- `GET /api/admin/products`、`POST /api/admin/products`：查询和新增商品。
- `PUT /api/admin/products/[id]`、`DELETE /api/admin/products/[id]`：更新和删除商品。
- `GET /api/admin/orders`、`PUT /api/admin/orders/[id]`：查询订单和更新订单状态。
- `GET /api/admin/categories`、`POST /api/admin/categories`：查询和新增分类。
- `DELETE /api/admin/categories/[id]`：删除无关联商品的分类。

## License

[MIT](./LICENSE)
