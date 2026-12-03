/**
 * 11.4: runtime tiers. **basic** — ticker, tween, timeline, scroll, text, CSS / WAAPI keyframes; **standard** — smooth
 * scrolling, drag-snap, SVG, sprites, GIF / APNG / WebP, Lottie; **advanced** — WebGL, 3D file parsing and decoders,
 * physics. A page that only uses basic modules never downloads standard or advanced code.
 */
type RuntimeTier = 'basic' | 'standard' | 'advanced';
/** A runtime module: `{ id, version, api }`, registered with `use()`. */
interface RuntimeModule<A = unknown> {
    /** Module id: 'core', 'format-css', 'scroll', … (import path `motionary/runtime/<id>`). */
    id: string;
    version: string;
    /** Other modules this one needs (registered first by `use()` callers). */
    requires?: string[];
    /** 11.4: runtime tier — basic · standard · advanced (docs/runtime-tiers.md). */
    tier?: RuntimeTier;
    /** The module's public API (what `requireModule(id)` returns). */
    api: A;
    /** Optional one-time setup, called on first registration. */
    setup?(registry: RuntimeRegistry): void;
}
interface RuntimeRegistry {
    version: string;
    modules: Map<string, RuntimeModule>;
    /** Shared per-page state slots (the ticker lives here). */
    slots: Record<string, unknown>;
}

type InstrumentKind = 'lens' | 'iris' | 'relief';
interface InstrumentView {
    resize(width: number, height: number): void;
    render(progress: number, tilt: number): void;
    dispose(): void;
}
/** A demand-rendered Three.js scene. The caller owns input, visibility and canvas lifetime. */
declare function createInstrument(canvas: HTMLCanvasElement, kind: InstrumentKind): InstrumentView;
type StageModel = 'vessel' | 'puck' | 'knob';
/** The numbers of a physically based material, as the product stage takes them (colour as #rrggbb). */
interface StageMaterial {
    color: string;
    metalness: number;
    roughness: number;
    clearcoat: number;
    anisotropy: number;
    iridescence: number;
    sheen: number;
    transmission: number;
}
interface StageView {
    /** Size in CSS pixels; `ratio` caps the pixel ratio (lower it while dragging on a slow device). */
    resize(width: number, height: number, ratio?: number): void;
    setMaterial(material: StageMaterial): void;
    /** Turn (radians around the vertical), pitch (radians), zoom (1 = framed). */
    render(yaw: number, pitch: number, zoom: number): void;
    /** Rebuild what a lost WebGL context took with it (the reflections). */
    restore(): void;
    dispose(): void;
}
/**
 * A product on a turntable under studio light: one lathe-turned model in a physically based material (metal,
 * clearcoat, brushed anisotropy, thin-film iridescence, sheen, transmission) lit by a room environment, with a soft
 * contact shadow. Rendered on demand; the caller owns input, visibility, sizing and the canvas.
 */
declare function createStage(canvas: HTMLCanvasElement, kind: StageModel): StageView;
/** What drives the orb each frame. */
interface OrbFrame {
    /** Seconds. */
    time: number;
    /** Surface swell as a share of the radius, 0–0.4. */
    amp: number;
    /** How fast the surface churns. */
    speed: number;
    /** How much the flow twists. */
    swirl: number;
    /** Base hue, 0–360. */
    hue: number;
}
interface OrbView {
    resize(width: number, height: number, ratio?: number): void;
    render(frame: OrbFrame): void;
    dispose(): void;
}
/** A liquid orb drawn by a small shader: a swelling, swirling surface with a Fresnel rim and a thin-film sheen. */
declare function createOrb(canvas: HTMLCanvasElement): OrbView;
interface SpatialInstrumentsApi {
    createInstrument: typeof createInstrument;
    createStage: typeof createStage;
    createOrb: typeof createOrb;
}
declare const spatialInstruments: RuntimeModule<SpatialInstrumentsApi>;

export { createInstrument, createOrb, createStage, spatialInstruments };
export type { InstrumentKind, InstrumentView, OrbFrame, OrbView, SpatialInstrumentsApi, StageMaterial, StageModel, StageView };
