# 出海罗盘 · CrossBorder Compass

<p align="center">
  <strong>跨境卖家的开源经营工作台</strong><br />
  利润测算 · 选品整理 · 物流比较 · 库存规划
</p>

<p align="center">
  <a href="./LICENSE">MIT License</a> · 零运行时依赖 · 隐私优先 · 可离线安装
</p>

> **项目状态：早期 MVP。** 当前经营指标、市场趋势、汇率、费率与物流报价均为演示数据，不是实时数据或商业建议。正式决策前请核对平台账单、供应商报价和目的地规则。

## 功能

| 模块 | 能做什么 | 当前数据 |
|---|---|---|
| 经营总览 | 快速浏览销售、利润、市场分布、商品表现和提醒 | 静态示例，不连接店铺 |
| 利润计算器 | 单件成本拆分、净利率与目标净利售价测算、复制摘要 | 汇率、费率需自行复核 |
| 选品机会 | 按品类和市场筛选方向、导出 CSV | 虚构机会样例 |
| 物流比价 | 按目的市场和重量查看不同运输方式的参考值 | 非承运商实时报价 |
| 库存规划 | 计算覆盖补货周期与安全库存的建议数量、下单时间 | 不含 MOQ、在途单和销量预测 |
| PWA 安装 | 加到桌面/主屏幕，首次在线后可离线打开应用壳 | 需要 HTTPS 或 localhost |

## 快速开始

### 需要什么

- Node.js 18 或更高版本（仅用于开发、构建和测试）
- npm（随 Node.js 安装）

应用没有生产运行时依赖，不需要数据库、账号或 API 密钥。

```bash
git clone https://github.com/zhangcanyi/agentuse.git
cd agentuse
npm install
npm run dev
```

终端默认显示 `http://localhost:4173`。`npm install` 只安装项目依赖（当前为空），创建依赖锁文件；然后打开本地地址即可。也可使用 `python3 -m http.server 8000` 直接运行源文件。

### 构建与预览

```bash
npm run check      # 语法检查 + 领域规则自动化测试
npm run build      # 生成可部署静态站点到 dist/
npm run preview    # 预览 dist，默认 http://localhost:4173
```

`HOST` 和 `PORT` 可覆盖默认监听地址和端口，例如 `PORT=8080 npm run dev`。`npm run preview` 之前先运行一次 `npm run build`。

### 制作安装/分发包

```bash
npm run package
```

命令会先检查、测试和构建，再生成 `release/crossborder-compass-0.2.0.tgz`。解压后将 `package/dist/` 发布至任意静态网站托管服务；正式安装 PWA 请使用 HTTPS 域名。`dist/` 和 `release/` 是构建产物，不需要提交 Git。

### 安装到设备

部署到 HTTPS 后，用支持 PWA 的浏览器打开：

- **Chrome / Edge 桌面端**：使用地址栏安装图标，或菜单里的“安装出海罗盘”。
- **Android**：浏览器菜单选择“安装应用”或“添加到主屏幕”。
- **iPhone / iPad**：Safari「分享」→「添加到主屏幕」。

详见 [用户指南](./docs/USER_GUIDE.md)。

## 项目规则与质量

- [贡献指南](./CONTRIBUTING.md)：开发流程与 PR 要求。
- [行为准则](./CODE_OF_CONDUCT.md)：社区协作约定。
- [安全策略](./SECURITY.md)：安全问题报告方式。
- [AGENTS.md](./AGENTS.md)：仓库开发约束与 Agent 指引。
- [架构说明](./docs/ARCHITECTURE.md)：代码结构和设计约束。
- [数据策略](./docs/DATA_POLICY.md)：数据存储、来源和免责声明。
- [更新日志](./CHANGELOG.md)：版本变化。

核心计算位于 `src/domain.mjs`，由 Node 内置测试覆盖。改动利润/库存规则时必须同步更新测试、单位说明和文档；新增真实数据源时必须说明来源、许可、时效和限制。运行全部检查：

```bash
npm run check && npm run build
```

## 隐私说明

当前版本没有后端、埋点、第三方 API 或账号体系。计算只在本机浏览器运行；明暗模式偏好保存在本地 `localStorage`，库存新增项刷新后会丢失。外部字体仅作视觉增强，离线时可回退到系统字体。详见 [数据策略](./docs/DATA_POLICY.md)。

## 路线图

- [ ] 导入/导出 SKU 库存表，并提供 CSV 模板与错误校验
- [ ] 用户可配置平台费、税费与履约费用公式
- [ ] 经授权、可追溯更新的汇率或市场数据适配器
- [ ] 更完善的单位测试、浏览器端无障碍与端到端测试
- [ ] 多语言界面与地区合规信息清单

欢迎通过 Issue 讨论需求；请先阅读 [贡献指南](./CONTRIBUTING.md)。

## 许可证

[MIT](./LICENSE)
