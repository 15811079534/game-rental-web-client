# 游戏租号用户前端架构

> 范围：Next.js 用户与号主页面，包含少量审核 / 纠纷管理界面。
> 状态：**源码现状**。核对日期：2026-11-23；基于 `main` 的源码快照 [b275e6ea9fbd](https://github.com/15811079534/game-rental-web-client/commit/b275e6ea9fbd91312c10f1c9cfdcba1cae3bd2fd)。这是仓库源码与配置视图，不是线上部署验收。

## 逻辑分层

![游戏租号用户前端逻辑分层](diagrams/rental-client-logical.png)

该应用使用 Next.js 16、React 19 和 TypeScript，用户、号主以及少量管理页面都在同一个 App Router 树中。React Query 管理业务数据请求，Zustand persist 保存用户与 token，并处理页面启动时的状态恢复。

`src/lib/api.ts` 当前直接请求本地 `http://localhost:8080/api`，不是已配置好的生产网关。业务接口分散在页面和 `pending-api.ts` 中，后者已经包含实际请求，文件名中的 pending 不代表所有函数都只是计划。

支付页为余额支付请求订单接口；支付宝分支按设备选择 PC/WAP 接口并提交后端返回的 HTML 表单。页面仍展示微信选项，但 `payOrder` 对余额和支付宝以外的方式抛出“不支持的支付方式”。实名认证页也明确显示演示环境提示。

## 核心运行关系

![游戏租号用户前端运行关系](diagrams/rental-client-runtime.png)

外部 API 只按前端调用契约表示，不推断其内部实现。

支付宝线表示浏览器提交后端返回的表单；回调由外部后端负责。

## 源码依据

| 关注点 | 仓库内依据 |
|---|---|
| 入口与依赖 | [`package.json`](../package.json)、[`src/app/layout.tsx`](../src/app/layout.tsx)、[`src/components/providers/Providers.tsx`](../src/components/providers/Providers.tsx) |
| API 与登录状态 | [`src/lib/api.ts`](../src/lib/api.ts)、[`src/lib/pending-api.ts`](../src/lib/pending-api.ts)、[`src/store/auth.ts`](../src/store/auth.ts) |
| 支付与演示边界 | [`src/app/payment/[orderId]/page.tsx`](../src/app/payment/[orderId]/page.tsx)、[`src/app/auth/verify/page.tsx`](../src/app/auth/verify/page.tsx)、[`next.config.ts`](../next.config.ts) |

## 边界与限制

- 本仓库没有业务后端实现。图中不绘制服务端数据库、缓存、任务或支付回调内部。
- 微信支付仅有界面选项，没有有效 `payOrder` 分支；实名认证页提示未接入真实核验。不得将这些页面外观当作能力完成证明。
- API 基址硬编码为 localhost，开发地址与真实部署地址需要单独配置核实；本次未做运行联调。

## 图源与维护

可编辑源文件：[ `rental-client-architecture.drawio` ](diagrams/rental-client-architecture.drawio)。修改应用入口、业务边界、接口、存储或外部集成时，同步更新本节说明、图源与 PNG 预览；先编辑 `.drawio` 中的原生图形，再逐页导出并检查文字、连线和缩略图。

本次已在本地检查 XML 结构、路由和 PNG 可读性；PNG 来自同一图源的本地渲染，未经过原生 draw.io 桌面编辑器导出验证。图中逻辑层与模块不自动代表独立进程。
