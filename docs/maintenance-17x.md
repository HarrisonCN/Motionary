# Motionary 17.x 维护计划

更新时间：2026-12-02。npm `latest` 为 17.17.0；main 上的 17.18.0（[#215](https://github.com/HarrisonCN/Motionary/pull/215)）、17.20.0（[#218](https://github.com/HarrisonCN/Motionary/pull/218)）与 17.21.0（[#220](https://github.com/HarrisonCN/Motionary/pull/220)、[#221](https://github.com/HarrisonCN/Motionary/pull/221)）发布提交都未打 tag、未发布，17.22（[#222](https://github.com/HarrisonCN/Motionary/pull/222)）、17.23（[#223](https://github.com/HarrisonCN/Motionary/pull/223)）、17.24（[#224](https://github.com/HarrisonCN/Motionary/pull/224)）、17.25（[#225](https://github.com/HarrisonCN/Motionary/pull/225)）与 17.26（[#226](https://github.com/HarrisonCN/Motionary/pull/226)）也一样；这几批和 17.27（建在 #226 之上，尚未合并）一起随 17.27.0 发布（版本同步见 17.27 的 PR）。发布状态以 Release 为准。
本计划基于当前源码、测试、CI 和 [稳定性约定](stability.md)，替代旧计划中尚未执行的版本预测。
版本号是目标范围；未合并、未发布的工作不标记为已发布。

> 2026-11-11：以下已完成版本的预算数字为当时记录，当前不再设数量或体积上限。

## 执行原则

- 2026-11-10 起：17.x 小版本按 [路线图](ROADMAP.md) 新增组件与特效（17.3 → 17.12），不增加新的大型运行时；`mo-*` 为默认标签，`usa-*` 为弃用别名。
- 核心零运行时依赖；组件数量与组件、聚合包和 npm 包体积均不设上限（2026-11-11 维护者明确），历史预算改作参考，保留实测报告与性能验证，见[体积策略](size-policy.md)。
- `usa-*` 与 `mo-*` 并存，事件继续使用 `usa:*`；Scene v3 保持兼容，保留已承诺的迁移路径。
- Studio、插件 API、MCP、AI、Figma 和跨平台导出仍为实验性，不因修复或补测试就改称稳定。
- 一个修复主题一个 PR；每轮必需 CI 通过且无已知重大缺陷后直接合并，按 SemVer 发布并提供可下载包体，无需逐次确认。`dist/` 只在发布 PR 更新，外部条件阻塞时明确保留未发布状态。
- 真机、读屏和原生编译尚未完成的项目保持待验证；不把模拟器结果写成真机结论。

## 迭代顺序与验收

| 顺序 / 目标版本 | 工作项 | 优先级 | 交付与验收 | 状态 |
| --- | --- | --- | --- | --- |
| M17-001 / 17.0.x | 修复 `mo-*` CSS 转换对属性值、注释、转义标识符和声明字符串的误改 | P1 | 回归用例在基线失败，修复后通过；DOM 中带原属性值的元素仍匹配样式；别名幂等；现有别名测试、类型检查、完整单测和固定体积预算通过 | [PR #171](https://github.com/HarrisonCN/Motionary/pull/171) 已合并，17.0.1 源码已同步 |
| M17-002 / 17.1 | 组件命名兼容与加载生命周期 | P1 | 按现有组件分类覆盖 `usa-*` / `mo-*` 混用、先后注册、延迟 CSS、反复挂载 / 卸载；三浏览器验证样式、事件、焦点和资源释放；已有 ESM / CDN 导入可用 | 按需分类 CSS、同源延迟加载与失败后重试纳入 17.2.1 回归 |
| M17-003 / 17.2 | 编辑、保存、迁移、重开和导出的一致性 | P1 | 复用 Scene v2/v3 与 Studio 工程语料，覆盖截断文件、未知版本、资源缺失和部分 AI 提案；校验失败工程不变，撤销恢复，支持子集的帧摘要一致，导出逐项报告损失 | 本轮验证多人保存、合并和重开。迁移与导出仍待验证 |
| M17-004 / 17.3 | 与 Gateway 17.x 的可重复互通 | P1 | 固定双方 commit / package 版本；覆盖工具发现、版本校验、Scene v3、结构化编辑提案、requestId 溯源、取消及错误回传；人工接受之前零工程写入 | 待双方传输修复通过 |
| M17-005 / 17.4（条件） | 现有组件的移动端与无障碍收尾 | P1 | 根据 M17-002/003 的证据修复键盘、缩放、reduced-motion 与触控问题；iOS VoiceOver / Android TalkBack / 强制颜色分别记录设备、系统、操作与结果；无真实设备时保留待验证 | 待实际测试条件 |
| 持续维护 / 17.x patch | 依赖、文档和发布质量 | P2 | 审核依赖升级，生成文档一致，体积实测准确；保持 v16-lts 严重缺陷 / 安全修复策略；版本和发布状态一致 | 2026-11-29 一轮见下方“依赖与发布维护（2026-11-29）” |

## M17-001 验收记录

- 复现：`test/mo-css-literals.test.ts`，12 个用例；原基线 **11 失败、1 通过**。
- 影响：17.0 的别名转换把 `[data-copy="usa-tab"]` 的值变成 `mo-tab`，导致原有属性不再匹配；含 CSS 分隔符的字符串 / 注释也可能被改写。
- 实现范围：仅别名入口的 CSS 转换、回归测试和说明；不修改组件基类或 lite 入口。
- 本地验证：新增回归和既有别名测试 **24/24 通过**；完整单测 **181 文件、2,196 用例全部通过**。
  类型检查、完整构建及 ESM / CJS 导出检查通过。
- 体积检查：**428 个条目全部在原预算内**；`components/mo` 为 **1,710 / 2,048 B gzip**，lite 保持 **71,672 / 71,680 B**。
  已重新生成体积报告并同步三语 README；文档一致性检查通过。
- 已增加三浏览器集成用例 `test/browser/mo-css-literals.spec.mjs`，覆盖实际样式复制、属性匹配与伪元素内容。
  本地 Playwright 浏览器安装包下载失败；PR #171 已在 Chromium、Firefox、WebKit 全部验证通过。
- PR 首次 CI：三浏览器、Node 20/24、六框架与 Gateway 互通均通过；Node 22 的 npm 包体积检查超限。
  维护计划与现有 ROADMAP 一样保留在仓库，不进入 npm 包，固定体积上限保持不变；本地打包复验通过。
- 合并状态：[PR #171](https://github.com/HarrisonCN/Motionary/pull/171) 已合并到 main。GitHub / npm 发布状态单独核验。

## 17.1 交互与液态导航更新

- 修复按压状态残留、子元素失焦后键盘按压不释放，以及磁吸待执行帧在失焦后重新激活的问题。
- 液态导航新增纵向布局、RTL 方向键与 Home/End，连续切换从当前视觉位置衔接，尺寸变化后自动对齐。
- 修复 value 属性更新和重新挂载时的选中项一致性，卸载时释放帧、动画和尺寸观察器。
- 补充单元及三浏览器回归，保持原固定体积上限。此项是 M17-002 的交互生命周期子集，其余命名与加载矩阵继续按计划推进。
- [PR #175](https://github.com/HarrisonCN/Motionary/pull/175) 已合并并发布 17.1.0。

## 17.2 命令面板交互

- 新增 Page Up / Page Down 按可视高度翻页，保留输入焦点。修复输入法确认时误执行命令、退场时重复触发事件和重新挂载后旧动画抢焦点。
- 此轮推进 M17-005 的键盘交互部分。M17-002 的加载矩阵与 M17-003 的工程一致性仍待验证。

## 17.2.1 按需样式加载

- 19 个分类逐一检查新旧标签的映射。组件首次挂载请求所属分类的 CSS，同分类的并发挂载共用请求。
- 回归场景包含首次请求失败后由旧标签重试、已挂载新标签收到样式以及再次挂载时复用成功请求。
- 前一轮命令面板已随 [17.2.0](https://github.com/HarrisonCN/Motionary/releases/tag/v17.2.0) 发布。

## 17.2.2 审计修复

[PR #179](https://github.com/HarrisonCN/Motionary/pull/179) 涵盖组件输入、插件隔离、模板验签、帧调度、自定义元素升级、Worker 画布、路由和双包发布重试。三语 README 补充了 v17 标签用法。浏览器矩阵和包体积预算沿用现有门槛。

后续在 17.x 单独验证标签注册和 CSS 迁移。先用混合标签、第三方样式表与层叠顺序的回归用例固定兼容行为，再衡量构建时生成样式的体积。拆包前先按 core、widgets、studio 分别检查导入路径、可独立发布的边界与迁移成本。

## 17.3 导航 I 与 `mo-*` 默认标签

- 新组件 `<mo-mega-menu>`、`<mo-nav-flyout>`、`<mo-fullscreen-menu>`、`<mo-breadcrumbs>`（展开式导航模式、键盘、reduced-motion，零依赖，自行注册 `mo-*`）。
- 特效包 `motionary/fx/hover`：text-roll、image-swap、focus-reveal、grid-warp、googly-eyes。
- `defineComponents()` / `defineWidgets()` 先启用 `mo-*`；单组件 / 分类入口保持原体积，需要时调用 `defineMoAliases()`。清单新增 `name`（`mo-*`），MCP 校验接受 `mo-*`，`mo-codemod tags` 批量改名。
- 展示页：多选 → 复制为 AI 提示词 + 分享链接。

## 依赖与发布维护（2026-11-29）

- Dependabot：[#203](https://github.com/HarrisonCN/Motionary/pull/203)（scorecard-action 2.6.0）与
  [#204](https://github.com/HarrisonCN/Motionary/pull/204)（11 个开发依赖，含 three 0.187、rollup 4.68、Playwright 1.65）
  更新到最新 main 后全部检查通过再合并。
- 关闭过期 PR：[#189](https://github.com/HarrisonCN/Motionary/pull/189)（17.3.1 已另行合入 `0834a1a31`，分支与 main
  冲突约 1,200 个文件）与 [#188](https://github.com/HarrisonCN/Motionary/pull/188)（要更正的 README 段落已不存在）。
- MCP `search_components`：#189 最后一个提交只部分进入 main，查询中间的 `mo-*` 标签不会映射（`menu mo-download-menu`
  排在首位的是 `usa-menu`）。改为在词边界处替换所有 `mo-`，回归用例修复前失败、修复后通过。
- 开发依赖安全公告：vitest 3.2.7 带入的 tinypool 1.1.1 有 critical（原型污染导致 RCE）；vitest 4 / 5 要求 Node 24 / 26，
  与 CI 的 Node 20 / 22 矩阵不兼容，因此用 `overrides` 把 vitest 的 tinypool 固定到已修复的 2.2.0（支持 Node 20+），
  完整单测 2,719 / 2,719 在修改前后都通过。其余可修复的传递依赖升到已修复版本：body-parser 2.4.0、zod 4.6.7（high），
  hono 4.13.23、@hono/node-server、fast-uri 3.1.9、ip-address 10.7.7、qs、serialize-javascript 7.1.4、seroval 1.6.12（moderate）。
  剩余 2 项 moderate 在 @vitest/mocker 3.x，只能随 vitest 4（需 Node 24）修复；CI 去掉 Node 20 / 22 后再升级。
- CI 新增依赖审计（Node 22）：运行时依赖出现 high / critical 即阻断；开发依赖只以警告报告，避免工具链公告阻断所有 PR。
- npm dist-tag：`next` 原指向 17.1.0（早于 `latest`），已改为与 `latest` 相同（17.17.0，motionary 与 use-scroll-animate）。

## 每轮完成条件

1. 从最新 main 与开放 PR 复核基线，避免覆盖已完成或进行中的工作。
2. 回归测试证明问题存在；修复后的测试验证实际行为。
3. 运行 `npm run typecheck`、`npm test`、构建及受影响的体积 / 文档 / 浏览器检查。
4. 以 PR 头提交的 Node 20/22/24、Chromium/Firefox/WebKit 等必需 CI 为合并依据，遵守 [release gate](release-gate.md)。
5. 更新本页的完成项、验证结果、PR 和下一项。发布另走现有发布流程，不用计划状态代替 Release。

## 与 Gateway 的依赖关系

M17-004 与 Gateway 的 G17-003 使用同一组固定版本语料；任一方升级后都执行工具发现 → 提案 → 校验 → 接受 / 拒绝 → 溯源测试。
Gateway 17.0 已发布，但其专用硬件长稳 / 基线和外部安全审查仍未完成；互通通过不等于这些闸门通过。
