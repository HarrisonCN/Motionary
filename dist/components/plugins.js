import { G as GPU_FX } from '../chunks/gpu-BnIGuL95.js';
import { TEXT3_FX } from './fx-text.js';
import { LIGHT_FX } from './fx-light.js';
import { DEPTH3_FX } from './fx-3d.js';
import { MORPH2_FX } from './fx-morph.js';
import { TRANSITIONS2_FX } from './fx-transitions.js';
import { WEATHER_FX } from './fx-weather.js';
import { PHYSICS2_FX } from './fx-physics.js';
import { FOCUS_FX } from './fx-focus.js';
import { MUSIC_FX } from './fx-music.js';
import { CHART_FX } from './fx-chart.js';
import { SHOP_FX } from './fx-shop.js';
import { SOCIAL_FX } from './fx-social.js';
import { GAME_FX } from './fx-game.js';
import { GEO_FX } from './fx-geo.js';
import { FORM_FX } from './fx-form.js';
import { AI_FX } from './fx-ai.js';
import { FESTIVAL_FX } from './fx-festival.js';
import { RETRO_FX } from './fx-retro.js';
import { ORGANIC_FX } from './fx-organic.js';
import { CYBER_FX } from './fx-cyber.js';
import { PAPER_FX } from './fx-paper.js';
import { SURFACE_FX } from './fx-surface.js';
import { GESTURE3_FX } from './fx-gesture.js';
import { SPATIAL_FX } from './fx-spatial.js';
import { CINEMA_FX } from './fx-cinema.js';
import { LOTTIE_FX } from './fx-lottie.js';
import { GENART_FX } from './fx-genart.js';
import { VIDEO_FX } from './fx-video.js';
import { SAFE_FX } from './fx-safe.js';
import { PERF3_FX } from './fx-perf.js';
import { HOVER_FX } from './fx-hover.js';
import { MATTER_FX } from './fx-matter.js';
import { DRAW_FX } from './fx-draw.js';
import { FIELD_FX } from './fx-field.js';
import { AURA_FX } from './fx-aura.js';
import { ACTIONS_FX } from './fx-actions.js';

const P = (name, effects) => ({ name, effects });
/** The `gpu` pack. */
const gpu = /*#__PURE__*/ P('gpu', GPU_FX);
/** The `text` pack. */
const text = /*#__PURE__*/ P('text', TEXT3_FX);
/** The `light` pack. */
const light = /*#__PURE__*/ P('light', LIGHT_FX);
/** The `depth` pack. */
const depth = /*#__PURE__*/ P('depth', DEPTH3_FX);
/** The `morph` pack. */
const morph = /*#__PURE__*/ P('morph', MORPH2_FX);
/** The `transitions` pack. */
const transitions = /*#__PURE__*/ P('transitions', TRANSITIONS2_FX);
/** The `weather` pack. */
const weather = /*#__PURE__*/ P('weather', WEATHER_FX);
/** The `physics` pack. */
const physics = /*#__PURE__*/ P('physics', PHYSICS2_FX);
/** The `focus` pack. */
const focus = /*#__PURE__*/ P('focus', FOCUS_FX);
/** The `music` pack. */
const music = /*#__PURE__*/ P('music', MUSIC_FX);
/** The `chart` pack. */
const chart = /*#__PURE__*/ P('chart', CHART_FX);
/** The `shop` pack. */
const shop = /*#__PURE__*/ P('shop', SHOP_FX);
/** The `social` pack. */
const social = /*#__PURE__*/ P('social', SOCIAL_FX);
/** The `game` pack. */
const game = /*#__PURE__*/ P('game', GAME_FX);
/** The `geo` pack. */
const geo = /*#__PURE__*/ P('geo', GEO_FX);
/** The `form` pack. */
const form = /*#__PURE__*/ P('form', FORM_FX);
/** The `ai` pack. */
const ai = /*#__PURE__*/ P('ai', AI_FX);
/** The `festival` pack. */
const festival = /*#__PURE__*/ P('festival', FESTIVAL_FX);
/** The `retro` pack. */
const retro = /*#__PURE__*/ P('retro', RETRO_FX);
/** The `organic` pack. */
const organic = /*#__PURE__*/ P('organic', ORGANIC_FX);
/** The `cyber` pack. */
const cyber = /*#__PURE__*/ P('cyber', CYBER_FX);
/** The `paper` pack. */
const paper = /*#__PURE__*/ P('paper', PAPER_FX);
/** The `surface` pack. */
const surface = /*#__PURE__*/ P('surface', SURFACE_FX);
/** The `gesture3` pack. */
const gesture3 = /*#__PURE__*/ P('gesture3', GESTURE3_FX);
/** The `spatial` pack. */
const spatial = /*#__PURE__*/ P('spatial', SPATIAL_FX);
/** The `cinema` pack. */
const cinema = /*#__PURE__*/ P('cinema', CINEMA_FX);
/** The `lottie` pack. */
const lottie = /*#__PURE__*/ P('lottie', LOTTIE_FX);
/** The `genart` pack. */
const genart = /*#__PURE__*/ P('genart', GENART_FX);
/** The `video` pack. */
const video = /*#__PURE__*/ P('video', VIDEO_FX);
/** The `safe` pack. */
const safe = /*#__PURE__*/ P('safe', SAFE_FX);
/** The `perf3` pack. */
const perf3 = /*#__PURE__*/ P('perf3', PERF3_FX);
/** The `hover` pack (17.3: text-roll, image-swap, focus-reveal, grid-warp, googly-eyes). */
const hover = /*#__PURE__*/ P('hover', HOVER_FX);
/** The Matter pack (17.6: particles, liquid metal, reaction diffusion and elastic fields). */
const matter = /*#__PURE__*/ P('matter', MATTER_FX);
/** SVG feedback strokes for deliberate forms (17.7). */
const draw = /*#__PURE__*/ P('draw', DRAW_FX);
/** Field effects (17.28: marbling, caustics shader, moire, chromatic split, directional hover, surface dent). */
const field = /*#__PURE__*/ P('field', FIELD_FX);
/** Aura shaders (17.29: sixteen WebGL2 fragment-shader backgrounds, each with a labelled CSS fallback). */
const aura = /*#__PURE__*/ P('aura', AURA_FX);
/** Action feedback (17.30: forty press effects that each say what the press did, plus hold, swipe and pull behaviours). */
const actions = /*#__PURE__*/ P('actions', ACTIONS_FX);
/** Every built-in plugin. */
const ALL_PLUGINS = [gpu, text, light, depth, morph, transitions, weather, physics, focus, music, chart, shop, social, game, geo, form, ai, festival, retro, organic, cyber, paper, surface, gesture3, spatial, cinema, lottie, genart, video, safe, perf3, hover, matter, draw, field, aura, actions];

export { ALL_PLUGINS, actions, ai, aura, chart, cinema, cyber, depth, draw, festival, field, focus, form, game, genart, geo, gesture3, gpu, hover, light, lottie, matter, morph, music, organic, paper, perf3, physics, retro, safe, shop, social, spatial, surface, text, transitions, video, weather };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/components/plugins.js.map