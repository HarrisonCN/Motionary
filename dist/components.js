import { defineRevealComponents } from './components/reveal.js';
export { REVEAL_EFFECTS, defineReveal, defineScrollProgress, defineScrolly, defineStagger, readScrollProgress, revealKeyframes } from './components/reveal.js';
import { defineTextComponents } from './components/text.js';
export { defineCounter, defineGlitch, defineGradientText, defineHandwriting, defineScramble, defineScrollHighlight, defineShimmerText, defineSplitText, defineTextRotate, defineTypewriter, defineWaveText, easeOutExpo, scrambleFrame } from './components/text.js';
import { defineInteractionComponents } from './components/interaction.js';
export { defineMagnetic, definePress, defineRipple, defineSpotlight, defineTilt } from './components/interaction.js';
import { defineFeedbackComponents } from './components/feedback.js';
export { SPINNER_VARIANTS, defineCheck, defineProgress, defineSkeleton, defineSpinner, defineToaster, toast } from './components/feedback.js';
import { defineBackgroundComponents } from './components/background.js';
export { defineAcrylic, defineAurora, defineBlobs, defineDotNetwork, defineGrain, defineGridGlow, defineMarquee, defineParticles, defineWaterRipple, fluentPreset } from './components/background.js';
import { defineTransitionComponents } from './components/transitions.js';
export { defineAccordion, defineDialog, defineViewSwitch, flip, viewTransition } from './components/transitions.js';
import { definePhysicsComponents } from './components/physics.js';
export { SPRING_EFFECTS, defineDraggable, defineOverscroll, defineSpring, springEffectKeyframes } from './components/physics.js';
import { defineCardComponents } from './components/cards.js';
export { CARD_EFFECTS, defineCard, defineCardStack, defineCarousel3d, defineStickyStack } from './components/cards.js';
import { defineClickComponents } from './components/click.js';
export { BUTTON_DEFORMS, CLICK_EFFECTS, MORPH_ICONS, PRESS_SINK, PRESS_SINK_MS, SPRING_ALIVE, defineButton, defineCheckbox, defineClick, defineDoubleTap, defineHold, defineIconMorph, defineLike, morphPath } from './components/click.js';
import { defineUiComponents } from './components/ui.js';
export { defineAvatarStack, defineBadge, defineBottomSheet, defineDrawer, defineFab, defineNavbar, definePopover, definePullRefresh, defineSlider, defineTabs } from './components/ui.js';
import { definePageComponents } from './components/page.js';
export { AMBIENT_EFFECTS, CURSOR_MODES, PAGE_EFFECTS, defineAmbient, defineAutoSkeleton, defineBackToTop, defineCursor, defineFullpage, defineLoadingBar, defineMotionSwitch, defineSplash, enableMpaTransitions, getMotionLevel, loadingBar, pageTransition, restoreMotionIntensity, scrollToTarget, setMotionIntensity, setMotionLevel, smoothScroll, supportsViewTransitions, themeTransition } from './components/page.js';
import { defineTimelineComponents } from './components/timeline.js';
export { defineTimeline } from './components/timeline.js';
import { defineGestureComponents } from './components/gesture.js';
export { definePinchZoom, defineSwipeable } from './components/gesture.js';
import { defineSvgComponents } from './components/svg.js';
export { ANIM_ICONS, MASK_SHAPES, defineAnimIcon, defineDraw, defineMaskReveal, defineMorph, drawLines, interpolatePath, morphTo, pathsCompatible } from './components/svg.js';
import { defineWebglComponents } from './components/webgl.js';
export { GL_FALLBACKS, PARTICLE_PRESETS, POST_EFFECTS, SHADERS, defineDistort, defineLiquid, definePostFx, defineShader, fragmentSource, glFallbackCss, glGovernor, glQuad, postFxShader, supportsWebGL, watchPowerSaver } from './components/webgl.js';
import { defineDepthComponents } from './components/depth.js';
export { defineCube, defineDepth, deviceTilt, orientationToTilt, requestOrientationPermission, supportsOrientation } from './components/depth.js';
import { defineLayoutComponents } from './components/layout.js';
export { autoAnimate, defineAutoAnimate, defineMasonry, flipFrames, masonryLayout, sharedTransition } from './components/layout.js';
import { definePacksComponents } from './components/packs.js';
export { PACKS, PACK_PRIMITIVES, applyPack, countUp, definePack, flyToCart } from './components/packs.js';
import { defineFxComponents } from './components/fx.js';
export { defineFx, registerBuiltinEffects } from './components/fx.js';
import { a as adoptVariants } from './chunks/variants-Dftjr4Oh.js';
export { V as VARIANTS, s as setVariant } from './chunks/variants-Dftjr4Oh.js';
import { k as canDefine } from './chunks/base-CyfWSCZg.js';
export { l as MOTION_SCALE, M as MOTION_SENSITIVITY_LEVELS, q as activeAnimations, u as adaptKeyframes, e as animateWithMotion, v as animationBudget, c as configureComponents, w as getMotionIntensity, g as getMotionSensitivity, m as motionScale, o as onFrame, p as prefersReducedMotion, x as schedulerStats, y as setAnimationBudget, z as setFrameBudget, A as withoutDeprecations } from './chunks/base-CyfWSCZg.js';
import { defineMoAliases } from './components/mo.js';
export { MOTION_TOKENS, MOTION_TOKENS_17, MOTION_TOKENS_18, applyMotionTokens, exportDesignTokens, getMotionTokens, importDesignTokens, importMotionTokens, mergeMotionTokens, motionEraTokens, motionToken, motionTokensToCss, motionTokensToJSON, motionTokensToVars, motionVar, parseDuration, parseEasing, resolveDurationToken, resolveEasingToken, resolveTokenAliases, setMotionEra, validateDesignTokens } from './components/tokens.js';
export { ALL_TAGS, LIVE_REGION_IDS, MOTION_SENSITIVITY, SENSITIVITY_CSS, STATIC_ALTERNATIVES, announce, auditMotionA11y, baselineReport, liveRegion, motionAllowed, restoreMotionSensitivity, setMotionSensitivity, staticAlternative, warnBaseline } from './components/a11y.js';
export { autoDegrade, loadCategoryStyles, loadedStyles, onDemandStyles } from './components/perf.js';
export { BRIDGE_PROTOCOL_VERSION, applyNativeSettings, connectNativeShell, detectNativeHost, isTrustedMessage, parseNativeSettings, postToNative } from './components/bridge.js';
export { C as COMPONENT_CATEGORIES } from './chunks/index-tags-CfIDDCLe.js';
export { B as BUILTIN_EFFECTS } from './chunks/builtins-DS_t58ho.js';
export { D as DEFAULT_MOTION_ERA, M as MOTION_ERA_ATTR, m as motionEra, p as parseMotionEra } from './chunks/era-t_cTkT6d.js';
export { EFFECT_KINDS, EFFECT_TRIGGERS, bindEffect, getEffect, hasEffect, listEffects, playEffect, registerEffect, registerEffects } from './chunks/registry-Cpusfm3q.js';
export { J as JOINING_SCRIPT, g as graphemes, s as splitOrder, a as splitText, b as splitTimeline, w as splitWords } from './chunks/split-BuAVrwT-.js';
export { M as MICRO_BEHAVIORS, a as MICRO_FEEDBACK, b as applyMicro, f as feedback, m as micro, c as microOf, d as microTransform, p as parseMicro, r as readFeel, e as readSpeed } from './chunks/micro-Cyx7zFOA.js';
export { M as MICRO_FEELS, a as MICRO_SPRINGS, c as createSpringGroup, m as microEasing, b as microSpring, s as settleTime, d as springFeel, e as springFromFeel, f as springSolution } from './chunks/spring-solver-wgpAIqjf.js';
export { S as SPRING_PRESETS, c as createSpring, l as linearEasing, p as projectInertia, r as resolveSpring, a as rubberBand, s as snapTo, b as spring, d as springEasing, e as springSamples, f as stepSpring, g as supportsLinearEasing } from './chunks/spring-COip3Tcg.js';
export { T as TIMELINE_PRESETS, r as resolvePosition, s as supportsNativeScrub, t as timeline } from './chunks/core-Dcyu5ESI.js';
export { c as categoryOf } from './chunks/category-for-tag-BpuolxLk.js';
export { e as expandContentAt, i as isExpanded, s as springAllDetails, a as springDetails, b as springExpand } from './chunks/expand-BHY24hnc.js';
export { g as gesture, p as pinchScale, s as swipeDirection } from './chunks/core-BzPZoyJL.js';
export { h as haptic } from './chunks/fx-BDT8hFrp.js';

/**
 * motionary/components
 *
 * Framework-agnostic, dependency-free animated UI components built on
 * Custom Elements + CSS + the Web Animations API. They run in any browser
 * and in Windows desktop apps that render with a web view: Electron, Tauri
 * (WebView2), WinUI 3 / WPF / WinForms with WebView2, and installed PWAs.
 *
 * ```js
 * import { defineComponents } from 'motionary/components';
 * defineComponents(); // registers every <usa-*> element
 * // or only what you use (tree-shakable):
 * import { defineTypewriter } from 'motionary/components/text';
 * ```
 *
 * Importing has no side effects and is SSR-safe; nothing is registered
 * until a `define*()` function runs in a browser.
 */
// 13.3.0: only the short licence line is kept in minified bundles (the long module doc above is not)
/** @license MIT motionary */
const BY_CATEGORY = {
    reveal: defineRevealComponents,
    text: defineTextComponents,
    interaction: defineInteractionComponents,
    feedback: defineFeedbackComponents,
    background: defineBackgroundComponents,
    transitions: defineTransitionComponents,
    physics: definePhysicsComponents,
    cards: defineCardComponents,
    click: defineClickComponents,
    ui: defineUiComponents,
    page: definePageComponents,
    timeline: defineTimelineComponents,
    gesture: defineGestureComponents,
    svg: defineSvgComponents,
    webgl: defineWebglComponents,
    depth: defineDepthComponents,
    layout: defineLayoutComponents,
    packs: definePacksComponents,
    fx: defineFxComponents,
};
/**
 * Register every component (or only the given categories). 17.3: `<mo-*>` is the default name — this turns on the
 * `mo-*` names first (`defineMoAliases()`); the `<usa-*>` names stay registered as deprecated aliases.
 * Safe to call more than once and on the server (no-op without DOM).
 */
function defineComponents(categories) {
    defineMoAliases();
    if (canDefine())
        adoptVariants();
    (categories || Object.keys(BY_CATEGORY)).forEach((c) => BY_CATEGORY[c]?.());
}

export { adoptVariants, defineBackgroundComponents, defineCardComponents, defineClickComponents, defineComponents, defineDepthComponents, defineFeedbackComponents, defineFxComponents, defineGestureComponents, defineInteractionComponents, defineLayoutComponents, definePacksComponents, definePageComponents, definePhysicsComponents, defineRevealComponents, defineSvgComponents, defineTextComponents, defineTimelineComponents, defineTransitionComponents, defineUiComponents, defineWebglComponents };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.34.0/dist/components.js.map