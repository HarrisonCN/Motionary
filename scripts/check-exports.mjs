// Smoke-test the published entry points (run after `npm run build`).
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

const require = createRequire(import.meta.url);
const entries = {
  'motionary': ['createScrollAnimate', 'getScrollProgress', 'supportsScrollTimeline', 'staggerChildren', 'timeline', 'parallax', 'PRESETS', 'registerPresets', 'reversePreset'],
  'motionary/presets/extended': ['EXTENDED_PRESETS', 'EXTENDED_PRESET_CATEGORIES', 'registerExtendedPresets'],
  'motionary/react': ['createReactHooks'],
  'motionary/vue': ['createVueComposables'],
  'motionary/svelte': ['scrollAnimate', 'scrollStagger'],
  'motionary/solid': ['scrollAnimate', 'scrollStagger', 'useScrollAnimate'],
  'motionary/element': ['defineScrollAnimate'],
  'motionary/components': ['defineComponents', 'COMPONENT_CATEGORIES', 'configureComponents', 'toast', 'viewTransition', 'flip', 'sharedTransition', 'defineTypewriter', 'defineDialog'],
  'motionary/components/reveal': ['defineRevealComponents', 'defineReveal', 'defineStagger', 'defineScrollProgress', 'defineScrolly'],
  'motionary/components/text': ['defineTextComponents', 'defineTypewriter', 'defineSplitText', 'defineScramble', 'defineCounter', 'defineShimmerText', 'defineTextRotate', 'defineWaveText', 'defineGlitch', 'defineGradientText', 'defineHandwriting', 'defineScrollHighlight'],
  'motionary/components/interaction': ['defineInteractionComponents', 'defineRipple', 'defineMagnetic', 'defineTilt', 'defineSpotlight', 'definePress'],
  'motionary/components/feedback': ['defineFeedbackComponents', 'defineSpinner', 'defineSkeleton', 'defineProgress', 'defineToaster', 'defineCheck', 'toast'],
  'motionary/components/background': ['defineBackgroundComponents', 'defineAurora', 'defineParticles', 'defineGrain', 'defineMarquee', 'defineAcrylic', 'defineGridGlow', 'defineBlobs', 'defineWaterRipple', 'defineDotNetwork', 'fluentPreset'],
  'motionary/components/physics': ['definePhysicsComponents', 'defineSpring', 'defineDraggable', 'defineOverscroll', 'spring', 'springEasing', 'createSpring', 'SPRING_PRESETS', 'projectInertia', 'snapTo', 'rubberBand'],
  'motionary/components/cards': ['defineCardComponents', 'defineCard', 'defineCardStack', 'defineStickyStack', 'defineCarousel3d', 'CARD_EFFECTS'],
  'motionary/components/click': ['defineClickComponents', 'defineClick', 'defineButton', 'defineIconMorph', 'defineLike', 'defineHold', 'defineDoubleTap', 'defineCheckbox', 'haptic', 'morphPath', 'BUTTON_DEFORMS'],
  'motionary/engine': ['motionClock', 'createTimeline', 'resolvePosition', 'hydrateMotion', 'ssrHead', 'HYDRATION_CSS', 'HYDRATE_PRESETS', 'setClock', 'getClock'],
  'motionary/dsl': ['parseMotion', 'serializeMotion', 'motion', 'bindMotion', 'applyMotion', 'createComponent'],
  'motionary/marketplace': ['pluginIntegrity', 'verifyPlugin', 'satisfies', 'checkCompat', 'MARKETPLACE', 'MARKETPLACE_FORMAT', 'searchPlugins', 'installPlugin', 'installedPlugins', 'fetchMarketplace', 'packManifest', 'validateManifest', 'loadEffectPack', 'EFFECT_PACK_FORMAT'],
  'motionary/native': ['toReactNative', 'toFlutter', 'nativeEasing', 'nativeTokens', 'entranceFrom'],
  'motionary/core': ['createMotion', 'PRESETS', 'preferredBackend', 'VERSION', 'applyMotionAttributes', 'parseMotionAttr'],
  'motionary/plugins': ['ALL_PLUGINS', 'retro', 'cinema', 'paper'],
  'motionary/runtime': ['use', 'requireModule', 'hasModule', 'getTicker', 'tween', 'timeline', 'Tween', 'Timeline', 'EASES', 'parseEase', 'cubicBezier', 'steps', 'RuntimeModuleError', 'RUNTIME_VERSION'],
  'motionary/runtime/format-css': ['formatCss', 'parseKeyframes', 'fromCssRule', 'fromWaapi', 'toWaapi', 'playKeyframes'],
  'motionary/runtime/format-motion': ['formatMotion', 'fromMotion', 'playMotion', 'springEase', 'motionEase'],
  'motionary/runtime/scroll': ['scroll', 'scrollScene', 'ScrollScene', 'refreshScenes', 'killScenes', 'allScenes', 'parseEdge', 'resolveRule'],
  'motionary/runtime/format-svg': ['formatSvg', 'playSmil', 'readSmil', 'morphPath', 'parsePath', 'flattenPath', 'pathLength', 'pointAtLength', 'samplePath', 'smilTime'],
  'motionary/runtime/text': ['text', 'splitText', 'segment'],
  'motionary/runtime/format-sprite': ['formatSprite', 'parseSpriteSheet', 'gridSheet', 'frameOrder', 'drawFrame', 'spritePlayer', 'imageSequence', 'preloadImages', 'sequencePlayer'],
  'motionary/runtime/smooth': ['smooth', 'smoothScroll', 'SmoothScroll', 'allSmooth'],
  'motionary/runtime/format-gif': ['formatGif', 'decodeGif', 'loadGif', 'lzwDecode', 'animatedImagePlayer'],
  'motionary/runtime/format-apng': ['formatApng', 'parseApng', 'apngFramePngs', 'decodeApng', 'loadApng', 'animatedImagePlayer'],
  'motionary/runtime/format-webp': ['formatWebp', 'parseWebp', 'webpFrameFiles', 'decodeWebp', 'loadWebp', 'animatedImagePlayer'],
  'motionary/runtime/gl': ['gl', 'createRenderer', 'Scene', 'Camera', 'GlNode', 'box', 'plane', 'sphere', 'torus', 'standardMaterial', 'unlitMaterial', 'shaderMaterial', 'texture', 'orbitControls', 'frameNode', 'bounds', 'scrubVideo', 'mat4', 'quatFromEuler', 'quatSlerp'],
  'motionary/runtime/format-gltf': ['formatGltf', 'loadGltf', 'parseGlb', 'gltfToNode', 'readAccessor', 'SUPPORTED_EXTENSIONS'],
  'motionary/runtime/format-obj': ['formatObj', 'loadObj', 'parseObj', 'parseMtl', 'objToNode', 'objMaterial'],
  'motionary/runtime/vector': ['vector', 'loadLottie', 'parseDotLottie', 'unzipEntries', 'lottiePlayer', 'renderLottieFrame', 'inspectLottie', 'propValue', 'transformAt', 'trimContours', 'loadLottieImages'],
  'motionary/runtime/physics': ['physics', 'createWorld', 'World', 'Body', 'Constraint', 'collide', 'dragConstraint'],
  'motionary/runtime/format-scene': ['formatScene', 'SCENE_FORMAT', 'migrateScene', 'validateScene', 'parseScene', 'sceneToWorld', 'worldToScene'],
  'motionary/runtime/drag-snap': ['dragSnap', 'createDragSnap', 'projectThrow', 'nearestSnap', 'rubberband', 'springStep', 'velocityTracker'],
  'motionary/runtime/gltf-anim': ['gltfAnim', 'gltfClips', 'sampleChannel', 'applyClip', 'deformModel', 'deformGeometry', 'gltfAnimator'],
  'motionary/components/snap-carousel': ['defineSnapCarousel'],
  'motionary/runtime/lottie-state': ['lottieState', 'applyTheme', 'ruleProp', 'createStateMachine', 'inspectStateMachine', 'compare'],
  'motionary/runtime/breath': ['breath', 'createBreath', 'getBreath', 'breathCurve', 'breathPhase', 'restLevel', 'alignDelay', 'organicJitter', 'breathScale', 'BREATH_DEFAULTS'],
  'motionary/runtime/gltf-decoders': ['gltfDecoders', 'provideGltfDecoder', 'providedDecoders', 'prepareGltf', 'decodeDraco', 'transcodeKtx2', 'DECODER_EXTENSIONS'],
  'motionary/components/gl-model': ['defineGlModel'],
  'motionary/components/dotlottie': ['defineDotLottie'],
  'motionary/components/ui': ['defineUiComponents', 'defineTabs', 'defineDrawer', 'defineBottomSheet', 'definePullRefresh', 'defineFab', 'defineNavbar', 'defineSlider', 'definePopover', 'defineBadge', 'defineAvatarStack', 'VARIANTS', 'setVariant'],
  'motionary/components/page': ['definePageComponents', 'defineCursor', 'defineFullpage', 'defineLoadingBar', 'defineBackToTop', 'defineAmbient', 'defineSplash', 'defineAutoSkeleton', 'defineMotionSwitch', 'pageTransition', 'enableMpaTransitions', 'themeTransition', 'smoothScroll', 'scrollToTarget', 'loadingBar', 'setMotionIntensity'],
  'motionary/components/react': ['createUsaComponents', 'USA_TAGS', 'eventName'],
  'motionary/components/vue': ['UsaPlugin', 'isUsaElement'],
  'motionary/components/svelte': ['usa', 'defineUsa', 'bindUsa'],
  'motionary/components/solid': ['usa', 'defineUsa', 'bindUsa'],
  'motionary/angular': ['usaInitializer', 'provideUsa', 'defineUsa', 'usaDetail', 'bindUsa', 'usaEventName', 'USA_TAGS', 'isUsaElement'],
  'motionary/tooling/ai': ['describeMotion', 'motionSnippet', 'suggestMotion', 'validateMotionSpec', 'intentFromSpec', 'specOf', 'MOTION_SPEC_SCHEMA'],
  'motionary/tooling/design': ['figmaToMotion', 'framerComponent', 'motionToCss', 'easingPoints'],
  'motionary/components/offscreen': ['installOffscreenPause', 'raf', 'caf', 'onFrame'],
  'motionary/components/gl-pool': ['installGLPool', 'uninstallGLPool', 'glPoolStats', 'glSupport'],
  'motionary/components/scene-v2': ['validateSceneV2', 'migrateToSceneV2', 'sceneV2ToAnimation', 'sceneV2ToTimeline', 'SCENE_V2_SCHEMA', 'SCENE_V2_FORMAT'],
  'motionary/components/perf-tasks': ['yieldToMain', 'shouldYield', 'runChunked'],
  'motionary/components/lazy': ['lazyDefine', 'defineUsed', 'loadCategory', 'categoryOfTag'],
  'motionary/components/transitions': ['defineTransitionComponents', 'defineDialog', 'defineAccordion', 'defineViewSwitch', 'viewTransition', 'flip'],
};

for (const [id, names] of Object.entries(entries)) {
  const esm = await import(id);
  const cjs = require(id);
  for (const mod of [esm, cjs]) {
    for (const name of names) assert.notEqual(typeof mod[name], 'undefined', `${id}: missing export ${name}`);
  }
}
const root = await import('motionary');
assert.equal(typeof root.default.init, 'function', 'default instance');
assert.equal(typeof require('motionary').default.init, 'function', 'default instance (CJS)');
// Browser bundles ship at their CDN paths (served by file path, not through `exports`)
for (const f of ['dist/index.umd.js', 'dist/presets-extended.umd.js', 'dist/element.umd.js', 'dist/components.umd.js', 'dist/components.css']) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), `missing ${f}`);
require('motionary/package.json');
// 10.1: runtime CDN builds + AI manifest
for (const f of ['dist/runtime.iife.js', 'dist/runtime/format-css.iife.js', 'dist/runtime/format-motion.iife.js', 'dist/runtime/gltf-decoders.iife.js', 'dist/runtime/breath.iife.js', 'dist/runtime/lottie-state.iife.js', 'dist/runtime/gltf-anim.iife.js', 'dist/runtime/drag-snap.iife.js', 'dist/runtime/format-scene.iife.js', 'dist/runtime/physics.iife.js', 'dist/runtime/vector.iife.js', 'dist/runtime/format-obj.iife.js', 'dist/runtime/format-gltf.iife.js', 'dist/runtime/gl.iife.js', 'dist/runtime/format-webp.iife.js', 'dist/runtime/format-apng.iife.js', 'dist/runtime/format-gif.iife.js', 'dist/runtime/smooth.iife.js', 'dist/runtime/format-sprite.iife.js', 'dist/runtime/text.iife.js', 'dist/runtime/format-svg.iife.js', 'dist/runtime/scroll.iife.js', 'dist/llms.txt', 'dist/llms-full.txt', 'dist/manifest.schema.json']) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
assert.equal(require('motionary/tooling/manifest.json').format, 'motionary/components', 'tooling/manifest.json');
// 10.1: motionary/runtime is SSR-safe — import, use() and tween in plain Node (no window / document)
const rtm = await import('motionary/runtime');
rtm.use();
const so = { v: 0 };
rtm.tween(so, { to: { v: 1 }, duration: 10, paused: true }).seek(10);
assert.equal(so.v, 1, 'runtime tween in Node');
assert.equal(typeof require('motionary/runtime/format-css').parseKeyframes, 'function');
// Component stylesheets resolve through `exports`
for (const css of ['components.css', 'components/text.css']) assert.ok(require.resolve(`motionary/${css}`).endsWith(`dist/${css}`), css);
// The component entries are SSR-safe: importing them in Node defines nothing and never throws
const comps = await import('motionary/components');
assert.doesNotThrow(() => comps.defineComponents());
assert.equal(comps.toast('x'), null);
// 2.0: the main entry no longer re-exports the framework factories
assert.equal(root.createReactHooks, undefined, 'createReactHooks moved to /react');
// 6.1: importing presets/extended registers its presets in the shared table
assert.ok(root.PRESETS['bounce-in-up'] && root.PRESETS['clip-diamond'], 'extended presets registered');
assert.ok(Object.keys(root.PRESETS).length >= 200, 'preset count');
// 13.0: the paths deprecated in 11.5 are removed; their layer subpaths serve the same files
for (const old of ['motionary/components/core', 'motionary/components/ai', 'motionary/components/design', 'motionary/design', 'motionary/components/angular', 'motionary/manifest.json', 'motionary/manifest.schema.json'])
  assert.throws(() => require.resolve(old), /ERR_PACKAGE_PATH_NOT_EXPORTED|not defined by "exports"|is not exported/, `${old} should be removed`);
assert.ok(!existsSync(new URL('../dist/deprecated/', import.meta.url)), 'dist/deprecated/ is gone');
console.log(`exports OK (ESM + CJS): ${Object.keys(entries).join(', ')}`);
