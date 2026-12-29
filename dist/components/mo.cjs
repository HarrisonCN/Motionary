'use strict';

var base = require('../chunks/base-Gf7P220y.cjs');

// Keep strings, comments, attribute selectors and escaped identifiers opaque. Braces / semicolons inside them
// are content, not rule boundaries (and an attribute value that happens to name a component must stay unchanged).
const CSS_TOKENS = /\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\[(?:\\[\s\S]|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|[^\]\\])*\]|(?:\\[\s\S]|[\w-]|[^\x00-\x7f])+|[^\w]/g;
/**
 * Rewrite component tag names in selectors only (the text in front of each `{` that is not an at-rule); declarations, at-rule
 * preludes such as `@keyframes usa-spin`, classes, attributes and custom properties are untouched.
 */
const rewriteTagSelectors = (text, replaceTag) => {
  let out = '', raw = '', renamed = '', first = '', previous = '';
  for (const [token] of text.matchAll(CSS_TOKENS)) {
    if (token === '{' || token === '}' || token === ';') {
      out += (token === '{' && first !== '@' ? renamed : raw) + token;
      raw = renamed = first = previous = '';
    } else {
      raw += token;
      const comment = token.startsWith('/*');
      if (!first && !comment && token.trim()) first = token;
      renamed += /^usa-[a-z]/.test(token) && previous !== '.' && previous !== '#' && previous !== ':'
        ? replaceTag(token) : token;
      if (!comment) previous = token;
    }
  }
  return out + raw;
};

// Generated from the component manifest.
const publicTagNames = 'abacus accordion acrylic activity-wall add-to-cart agent-desk agent-run ai-stream align-switch ambient analog-stick anemometer anim-icon announcement-bar aquarium ascii-print audio audio-mixer aurora auto-animate auto-skeleton avatar-stack back-to-top badge badge-wall balance-scale bar-chart bar-race barometer bell-toggle bento bezier-lab bg-generator binoculars blobs bloom-toggle bobbin-winder bookshelf border-beam bottom-sheet bounce-button breadcrumbs breath-guide breath-orb bulge-volume bullet-chart bunny-state button button-gauge button-sewing cable-connect calculator calendar-strip campfire candle card card-stack carousel carousel-3d cart-badge cart-drawer cassette-tape celebrate center-bars chapter-nav chat-composer chat-head check checkbox checklist chem-thermometer chess-clock chip-input circular-text click clip-trimmer clock-control clothesline code-export code-shake code-tabs coffee-timer color-picker color-swatches combination-lock combobox command-palette comment-thread compare comparison-table compass connect-beam consent contact-sheet contents-island context-menu contextual-toolbar contour-relief copy-button countdown counter cta-popup cube cube-gallery cursor cut-reveal data-table date-picker delivery-tracker depth desktop-windows dialog dice-roll diff-viewer dip-switch disclosure distort dither-gradient dock domino-row donut-chart dot-matrix-gen dot-network dot-plot dotlottie double-tap download-button download-glow download-menu drafting-compass draggable draw drawer drop-control drum-pad eclipse-toggle edge-glow elastic-accordion elastic-frame elastic-mesh elastic-scroll elastic-slider elastic-string elevator-panel embroidery-hoop emoji-picker empty-state enlarger-timer enlarging-easel equalizer expand-cards fab fabric-bolt fan-carousel festival-banner field file-drop file-tree film-advance filter-chips firefly-jar flashlight-tabs flight-status fling-dial fling-marquee fling-ruler fling-tabs flip-coin float-bubbles flow-edge fluff-mascot fluid-orb fluid-type fluted-glass follow-eyes form-stepper fortune-cookie franking-meter frost-card fullpage fullscreen-menu funnel-chart fx gantt gauge gear-train gen-art generation-queue gesture-fx gesture-sticker gl-model gl-scene glance-card glass-accordion glass-action-button glass-badge glass-button glass-button-group glass-card glass-checkbox glass-date-reel glass-dialog glass-dropdown glass-folder glass-input glass-menu glass-popover glass-search glass-select glass-slide-confirm glass-slider glass-sweep glass-switch glass-tabs glass-toaster glitch globe glucose-sparkline gpu-particles gradient-editor gradient-text grain grainline gravity-well grid-glow groove-toggle gyro-card halo-segmented halo-slider handwriting heart-monitor heatmap helpful-vote hero-video hold hold-action horizontal-scroll hotspots hourglass houseplant hover-card hover-reveal-list hud-panel hue-orbit hydrate icon icon-morph icon-picker image-trail image-tunnel infinite-scroll infinity-loop ink-flow ink-switch inline-edit install-button iridescent-surface iris-diaphragm jelly-button jelly-cube jelly-switch json-viewer kanban keyframe-editor kite knitting-counter kpi label-maker lantern lava-lamp leaderboard leaf-tabs lens-aperture lens-stack letter-opener letter-swap light-loader light-study lightbox lighthouse like line-chart line-loop liquid liquid-glass liquid-lens liquid-metal liquid-nav loading-bar location-card lottie lottie-icon lottie-player luminous-switch lyrics magnet-lines magnetic magnetic-cluster magnetic-field mail-bag mail-slot marquee mask-reveal masonry masonry-flow mega-menu mention-input menu menu-toggle merge-drops message-list meteors meter-countdown metronome micro micro-button micro-checkbox micro-input micro-segmented micro-slider micro-stepper micro-switch milestones mochi-jump modal moment-grid moment-tile moon-phase morph morph-card motion motion-inspector motion-prefs motion-prompt motion-spec motion-switch motion-theme multi-select music-box music-player native-preview nav-flyout nav-morph navbar negative-carrier newton-cradle nixie-tube node-canvas notch-slider notification-bell number-stepper odometer orbit-gallery orbit-pass orbit-progress orbit-rings organic-card otp overscroll pack page-flip pagination panorama paper-plane paper-safe paper-trimmer parallax-layers parcel-twine particle-button particle-icon particle-orb particles password path-motion pause-all paw-refresh pebble-rating peek-buddy peel-button peel-card peg-board pendulum-clock perf-monitor physics-playground piano-keys pigeonholes pinch-stage pinch-zoom pinwheel pixel-status pixel-transition plan-picker player plugin-card plugin-store pneumatic-tube po-box polaroid-print popover post-fx postage-scale postmark presence press pricing prize-wheel process-trays product-gallery product-stage progress progress-ring progress-tabs prop-panel protractor pull-cord pull-refresh quarter-ring race-telemetry radar radial-bars radial-menu radio-tuner rain-gauge range-slider rating-bars reaction-field reactions read-more red-envelope refract-bar retro-button retro-grid reveal reveal-footer revision-reveal ribbon-player ride-status ripple ripple-grid rive rocker-switch rotary-dial route-sparkline route-transition rubber-stamp safelight sand-player sand-rake scatter-field scene scoreboard scramble scratch-card scroll-bg scroll-cue scroll-highlight scroll-progress scroll-ring scroll-scene scroll-velocity scroll-zoom scrollspy scrolly scrub-number scrub-wave seam-gauge search-bar search-field segmented select sewing-machine shader shader-backdrop shape-divider share-button sheet shimmer-text shortcut shuffle-grid sidebar signature-pad six-dot-orbit size-chart skeleton skeleton-reveal sketch-chart slide-confirm slide-rule slider sliding-puzzle slope-chart smooth-scroll snap-carousel snow-globe softbody-panel sortable-list sparkline spatial-card spinner spirit-level splash split-flap split-pane split-text spotlight spring spring-accordion spring-chain spring-code spring-collapse spring-copy spring-counter spring-grid spring-island spring-lab spring-like spring-list spring-pager spring-peek spring-pip spring-rating spring-scrollbar spring-sheet spring-stack spring-swipe spring-tags spring-toasts squircle squish-indicator squish-key squish-stepper stack-slider stagger stamp-sheet star-finder star-rating status-pill steam-iron step-track step-wedge stepper sticky-cta sticky-stack sticky-wall stopwatch stories story storyboard strength-meter stretch-dots studio-rail subscribe suggestion-chips sun-timeline sundial sweep-lines swing-sign swipe-deck swipeable switch tab-bar tabs tada-button tag-cloud talk-buddy tape-measure tea-cup tear-pad terminal test-strip text-loupe text-pressure text-reveal text-rotate text-splitter textarea theme-surface theme-switcher thermostat thread-tension three-dot-bounce tic-tac-toe tick-gauge ticket-dispenser tide-progress tile-relay tile-toss tilt time-picker timeline tip title-sequence toast-stack toaster toggle-group token-editor tone-curve tour traffic-light trail-map transfer-button transit-progress treemap triple-pulse tristate-check turntable twin-title typewriter upload-progress validation-summary vending-machine vernier-caliper video-card view-switch virtual-list vital-wave voice-button volume-knob waffle-chart warm-moment watch-crown water-ripple wave-text wax-seal weather-card wheel-picker wifi-signal wind-chime worker-canvas workout-player xp-bar zipper zoom-lens zoom-slider';

/**
 * motionary/components/mo — the 17.0 `<mo-*>` names.
 *
 * After `defineMoAliases()` every default `<usa-*>` element is also registered as `<mo-*>` (`<usa-switch>` →
 * `<mo-switch>`): a subclass, so attributes, properties and `usa:*` events are the same. The component styles are extended
 * with matching public tag selectors the first time a `<mo-*>` element connects, so pages that never use `mo-*` pay nothing.
 *
 * The no-build bundles (`components.umd.js`, `widgets.umd.js`) call it before they register anything. With ESM, call it
 * once, ideally before you define components; `usa-*` elements defined earlier (the default component set) and `mo-*`
 * elements already on the page are picked up too. Kept out of the component base so `usa-*` pages keep their size.
 *
 * ```ts
 * import { defineMoAliases } from 'motionary/components/mo';
 * import { defineComponents } from 'motionary/components';
 * defineMoAliases();
 * defineComponents();   // <mo-card>, <mo-tabs>, … and <usa-*> both work
 * ```
 */
/** The `mo-*` alias of a default `usa-*` tag (`usa-switch` → `mo-switch`), or `null` for any other tag. */
const aliasTag = (tag) => (/^usa-[a-z]/.test(tag) ? 'mo-' + tag.slice(4) : null);
/** Return a copy of the stylesheet with public tag selectors. */
const aliasCss = (text) => rewriteTagSelectors(text, tag => 'mo-' + tag.slice(4));
let started = false;
function styleLoaded(event) {
    if (event.target?.matches?.('link[data-usa-css]'))
        scan();
}
const seen = /*#__PURE__*/ new WeakSet();
/** Extend style selectors in place so media queries, cascade layers and declaration order stay intact. */
function extendSelectors(rules) {
    for (const rule of rules) {
        if ('selectorText' in rule) {
            const style = rule;
            const selector = style.selectorText;
            const renamed = aliasCss(selector + '{').slice(0, -1);
            if (renamed !== selector)
                style.selectorText = selector + ',' + renamed;
        }
        if ('cssRules' in rule)
            extendSelectors(rule.cssRules);
    }
}
function scan() {
    const d = document;
    for (const s of [...d.styleSheets, ...(d.adoptedStyleSheets || [])]) {
        const o = s.ownerNode;
        if (seen.has(s) || (o && !o.matches('[data-usa],[data-usa-css]')))
            continue;
        try {
            if (!s.cssRules.length)
                continue;
            extendSelectors(s.cssRules);
            seen.add(s);
        }
        catch {
            // A pending or cross-origin stylesheet may not expose writable rules.
        }
    }
}
function alias(tag, ctor) {
    const a = aliasTag(tag);
    if (!a || customElements.get(a))
        return;
    const C = ctor;
    class Alias extends C {
        connectedCallback() {
            super.connectedCallback?.();
            // A stable listener also handles a later stylesheet load without adding duplicate listeners.
            document.addEventListener('load', styleLoaded, true);
            scan();
        }
    }
    customElements.define(a, Alias);
}
/**
 * Turn on the `<mo-*>` names: every `usa-*` element defined from now on gets its `mo-*` alias, and so do the default
 * components already defined and any `usa-*` definition behind a `<mo-*>` element already on the page. Idempotent.
 */
function defineMoAliases() {
    if (!base.canDefine() || started)
        return;
    started = true;
    const reg = customElements;
    const define = reg.define;
    reg.define = function (name, ctor, options) {
        define.call(this, name, ctor, options);
        alias(name, ctor);
    };
    const names = publicTagNames.split(' ');
    globalThis.document?.querySelectorAll('*').forEach(({ localName }) => {
        if (localName.startsWith('mo-'))
            names.push(localName.slice(3));
    });
    for (const name of names) {
        const tag = 'usa-' + name;
        const ctor = reg.get(tag);
        if (ctor)
            alias(tag, ctor);
    }
}

exports.aliasCss = aliasCss;
exports.aliasTag = aliasTag;
exports.defineMoAliases = defineMoAliases;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.11.0/dist/components/mo.cjs.map