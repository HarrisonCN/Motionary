# `<mo-ai-stream>` — AI stream

> Element name `<mo-ai-stream>` (default since 17.3); the legacy name `<usa-ai-stream>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

The answer panel of an AI assistant. Push chunks as they arrive and it reveals them as a steady flow of words, catching up when it falls behind. Thinking, streaming, done, stopped and error states, Stop, Copy and Retry; screen readers hear whole sentences.

- **Category:** ui · **since** 17.27
- **Import:** `import { defineAiStream } from 'motionary/components/widgets'` then `defineAiStream();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `speed`, `thinking-label`, `stop-label`, `copy-label`, `copied-label`, `retry-label`, `stopped-label`, `done-label`, `error-label`
- **Events:** `usa:state`, `usa:done`, `usa:stop`, `usa:retry`, `usa:copy`
- **Slots:** —
- **Methods:** `start()`, `push()`, `finish()`, `fail()`, `stop()`, `reset()`
- **Source:** [src/components/widgets/ai-stream.ts](../../src/components/widgets/ai-stream.ts)

## Minimal example

```html
<mo-ai-stream thinking-label="思考中" stop-label="停止" copy-label="复制" copied-label="已复制" retry-label="重试" stopped-label="已停止" done-label="回答完毕" error-label="回答没能完成。" label="助手回答">流式输出会把文字匀速显示出来，**落后时**自动追上。</mo-ai-stream>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineAiStream } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineAiStream(); // registers <mo-ai-stream>

/* then use it in your HTML:
<mo-ai-stream thinking-label="思考中" stop-label="停止" copy-label="复制" copied-label="已复制" retry-label="重试" stopped-label="已停止" done-label="回答完毕" error-label="回答没能完成。" label="助手回答">流式输出会把文字匀速显示出来，**落后时**自动追上。</mo-ai-stream>
*/
```
