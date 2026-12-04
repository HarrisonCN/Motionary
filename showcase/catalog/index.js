// Gallery catalog extensions, one module per category added after v2.2 (in display order).
import * as physics from './physics.js';
import * as cards from './cards.js';
import * as click from './click.js';
import * as ui from './ui.js';
import * as page from './page.js';
import * as v28 from './text-bg-fluent.js';
import * as timeline from './timeline.js';
import * as gesture from './gesture.js';
import * as svg from './svg.js';
import * as webgl from './webgl.js';
import * as depth from './depth.js';
import * as layout from './layout.js';
import * as packs from './packs.js';
import * as fx from './fx.js';
import * as widgets from './widgets.js';
import * as luminous from './luminous.js';
import * as activity from './activity.js';
import * as matter from './matter.js';
import * as forms from './forms.js';
import * as instruments from './instruments.js';
import * as moments from './moments.js';
import * as tactile from './tactile.js';
import * as kit from './kit.js';
import * as blocks from './blocks.js';
import * as parts from './parts.js';
import * as studio from './studio.js';
import * as icons from './icons.js';
import * as toolkit from './toolkit.js';
import * as micro from './micro.js';
import * as springs from './springs.js';
import * as damped from './damped.js';
import * as fling from './fling.js';
import * as snap from './snap.js';
import * as force from './force.js';
import * as inspired from './inspired.js';
import * as guanmo from './guanmo.js';
import * as guanmoMore from './guanmo-more.js';
import * as yuidot from './yuidot.js';
import * as deskToys from './desk-toys.js';
import * as retroGadgets from './retro-gadgets.js';
import * as spatialMaterial from './spatial-material.js';
import * as shapeStudio from './shape-studio.js';
import * as workbench from './workbench.js';

export const EXTENSIONS = [physics, cards, click, ui, page, v28, timeline, gesture, svg, webgl, depth, layout, packs, fx, widgets, luminous, activity, matter, forms, instruments, moments, tactile, kit, blocks, parts, studio, icons, toolkit, micro, springs, damped, fling, snap, force, inspired, guanmo, guanmoMore, yuidot, deskToys, retroGadgets, spatialMaterial, shapeStudio, workbench];

/** item id → (stage, lib, T) => void: live-demo wiring contributed by the extensions. */
export const WIRES = Object.assign({}, ...EXTENSIONS.map((e) => e.wire || {}));
