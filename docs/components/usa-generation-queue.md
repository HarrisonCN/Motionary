# `<mo-generation-queue>` — Generation queue

> Element name `<mo-generation-queue>` (default since 17.3); the legacy name `<usa-generation-queue>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A queue of generation jobs with live progress. Each job shows its state (queued, running, done, failed, cancelled) in words and colour; drag a row by its handle, or use the arrow keys, to reorder. Cancel, retry and remove from each row.

- **Category:** ui · **since** 17.27
- **Import:** `import { defineGenerationQueue } from 'motionary/components/widgets'` then `defineGenerationQueue();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `jobs`, `label`, `states`, `cancel-label`, `retry-label`, `remove-label`, `empty-label`, `progress-label`, `move-label`, `moved-label`, `removed-label`
- **Events:** `usa:change`, `usa:reorder`, `usa:cancel`, `usa:retry`, `usa:remove`
- **Slots:** —
- **Methods:** `addJob()`, `updateJob()`, `removeJob()`
- **Source:** [src/components/widgets/generation-queue.ts](../../src/components/widgets/generation-queue.ts)

## Minimal example

```html
<mo-generation-queue states="排队中,生成中,已完成,失败,已取消" cancel-label="取消" retry-label="重试" remove-label="移除" empty-label="队列是空的" progress-label="总进度" move-label="移动 {title}，第 {n} 位，共 {total} 个" moved-label="{title} 移到第 {n} 位，共 {total} 个" removed-label="已移除 {title}" label="生成队列" jobs='[{"id":"a","title":"海报 · 夜景","state":"running","progress":0.42},{"id":"b","title":"产品图 · 白底","state":"queued"},{"id":"c","title":"头像 · 水彩","state":"done"},{"id":"d","title":"视频封面","state":"failed","detail":"超时"}]'></mo-generation-queue>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGenerationQueue } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGenerationQueue(); // registers <mo-generation-queue>

/* then use it in your HTML:
<mo-generation-queue states="排队中,生成中,已完成,失败,已取消" cancel-label="取消" retry-label="重试" remove-label="移除" empty-label="队列是空的" progress-label="总进度" move-label="移动 {title}，第 {n} 位，共 {total} 个" moved-label="{title} 移到第 {n} 位，共 {total} 个" removed-label="已移除 {title}" label="生成队列" jobs='[{"id":"a","title":"海报 · 夜景","state":"running","progress":0.42},{"id":"b","title":"产品图 · 白底","state":"queued"},{"id":"c","title":"头像 · 水彩","state":"done"},{"id":"d","title":"视频封面","state":"failed","detail":"超时"}]'></mo-generation-queue>
*/
```
