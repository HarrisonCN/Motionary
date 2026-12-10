import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { injectLg } from './lg/kit';
import type { Demo } from './lg/demos/types';
import { actionBasic, actionReset, buttonClear, buttonCorners, buttonLink, buttonProps, buttonPull, buttonScrim, buttonTinted } from './lg/demos/buttons';
import { badgeBasic, badgeColors, badgeDock, badgeInline, badgePalette, badgeProduct, badgeTint } from './lg/demos/badges';
import { tabsBasic, tabsIcons, tabsVertical } from './lg/demos/tabs';
import { cardBasic, cardWidgets, checkboxBasic, checkboxColors, slider, sliderColors, switchBasic, switchColors } from './lg/demos/surfaces';
import { dropdownBasic, dropdownGroup, dropdownStretch, menuBasic, menuOptions, menuSides, popoverBasic, selectBasic } from './lg/demos/menus';
import { inputBasic, searchBasic } from './lg/demos/fields';
import { dialogAlert, dialogBasic, dialogInline, dialogStack } from './lg/demos/dialogs';
import { defineGlassAccordion } from './glass-accordion';
import { defineGlassToaster } from './glass-toaster';
import { defineGlassDateReel } from './glass-date-reel';
import { defineGlassSlideConfirm } from './glass-slide-confirm';
import { defineGlassSweep } from './glass-sweep';
import { defineGlassButtonGroup } from './glass-button-group';

/** A docs demo that one of the kit's own elements already draws: the element and its attributes. */
function element(define: (tag?: string) => unknown, tag: string, attrs: Record<string, string> = {}) {
  return (): Demo => {
    define(tag);
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return { el, destroy: () => {} };
  };
}

/**
 * Every demo of Liquid Glass UI's documentation (liquidglass.onemorethink.dev/docs), by the name of its file
 * there without the `glass-` prefix. The demos are the originals (MIT, github.com/bilalgursen/liquid-glass),
 * rebuilt with this kit's plain-DOM ports: the same classes, copy and behaviour.
 */
export const GLASS_DEMOS: Record<string, () => Demo> = {
  'button-clear': buttonClear,
  'button-props': buttonProps,
  'button-tinted': buttonTinted,
  'button-link': buttonLink,
  'button-scrim': buttonScrim,
  'button-corners': buttonCorners,
  'button-pull': buttonPull,
  'action-button-basic': actionBasic,
  'action-button-reset': actionReset,
  'sweep-basic': /*#__PURE__*/ element(defineGlassSweep, 'usa-glass-sweep', { demo: 'pay' }),
  'sweep-options': /*#__PURE__*/ element(defineGlassSweep, 'usa-glass-sweep', { demo: 'options' }),
  'tabs-basic': tabsBasic,
  'tabs-icons': tabsIcons,
  'tabs-vertical': tabsVertical,
  'badge-basic': badgeBasic,
  'badge-colors': badgeColors,
  'badge-palette': badgePalette,
  'badge-product': badgeProduct,
  'badge-dock': badgeDock,
  'badge-tint': badgeTint,
  'badge-inline': badgeInline,
  'slide-to-confirm-compact': /*#__PURE__*/ element(defineGlassSlideConfirm, 'usa-glass-slide-confirm', { demo: 'compact' }),
  'slide-to-confirm-mirror': /*#__PURE__*/ element(defineGlassSlideConfirm, 'usa-glass-slide-confirm', { demo: 'alarm' }),
  'card-basic': cardBasic,
  'card-widgets': cardWidgets,
  'range-slider': slider,
  'range-slider-colors': sliderColors,
  switch: switchBasic,
  'switch-colors': switchColors,
  checkbox: checkboxBasic,
  'checkbox-colors': checkboxColors,
  'select-basic': selectBasic,
  'button-group-basic': /*#__PURE__*/ element(defineGlassButtonGroup, 'usa-glass-button-group', { demo: 'basic' }),
  'button-group-split': /*#__PURE__*/ element(defineGlassButtonGroup, 'usa-glass-button-group', { demo: 'split' }),
  'button-group-vertical': /*#__PURE__*/ element(defineGlassButtonGroup, 'usa-glass-button-group', { demo: 'vertical' }),
  'dropdown-menu-basic': dropdownBasic,
  'dropdown-menu-stretch': dropdownStretch,
  'dropdown-menu-group': dropdownGroup,
  'popover-basic': popoverBasic,
  'menu-basic': menuBasic,
  'menu-sides': menuSides,
  'menu-options': menuOptions,
  'search-basic': searchBasic,
  'input-basic': inputBasic,
  'dialog-basic': dialogBasic,
  'dialog-stack': dialogStack,
  'dialog-alert': dialogAlert,
  'dialog-inline': dialogInline,
  'accordion-basic': /*#__PURE__*/ element(defineGlassAccordion, 'usa-glass-accordion'),
  'accordion-tiles': /*#__PURE__*/ element(defineGlassAccordion, 'usa-glass-accordion', { variant: 'tiles' }),
  'toast-basic': /*#__PURE__*/ element(defineGlassToaster, 'usa-glass-toaster', { demo: 'basic' }),
  'toast-types': /*#__PURE__*/ element(defineGlassToaster, 'usa-glass-toaster', { demo: 'types' }),
  'toast-custom': /*#__PURE__*/ element(defineGlassToaster, 'usa-glass-toaster', { demo: 'custom' }),
  'date-reel-basic': /*#__PURE__*/ element(defineGlassDateReel, 'usa-glass-date-reel'),
};

/**
 * One demo of Liquid Glass UI's documentation, exactly as the docs show it: `<mo-glass-demo name="menu-sides">`.
 * Names: button-clear, button-props, button-tinted, button-link, button-scrim, button-corners, button-pull,
 * action-button-basic, action-button-reset, sweep-basic, sweep-options, tabs-basic, tabs-icons, tabs-vertical,
 * badge-basic, badge-colors, badge-palette, badge-product, badge-dock, badge-tint, badge-inline,
 * slide-to-confirm-compact, slide-to-confirm-mirror, card-basic, card-widgets, range-slider, range-slider-colors,
 * switch, switch-colors, checkbox, checkbox-colors, select-basic, button-group-basic, button-group-split,
 * button-group-vertical, dropdown-menu-basic, dropdown-menu-stretch, dropdown-menu-group, popover-basic, menu-basic,
 * menu-sides, menu-options, search-basic, input-basic, dialog-basic, dialog-stack, dialog-alert, dialog-inline,
 * accordion-basic, accordion-tiles, toast-basic, toast-types, toast-custom, date-reel-basic. The element adds no box
 * of its own: put it where the demo should stand (the docs centre it on a light stage).
 */
export type UsaGlassDemoElement = UsaElement;

export function defineGlassDemo(tag = 'usa-glass-demo'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassDemo extends Base {
    static get observedAttributes(): string[] {
      return ['name'];
    }
    mount(): void {
      injectLg();
      const make = GLASS_DEMOS[this.str('name', 'button-clear')];
      if (!make) return;
      const d = make();
      d.el.setAttribute('data-mo-lg', '');
      this.append(d.el);
      d.start?.();
      this.onCleanup(() => {
        d.destroy();
        d.el.remove();
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
