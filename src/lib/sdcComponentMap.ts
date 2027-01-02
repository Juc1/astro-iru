/**
 * =============================================================================
 * DRUPAL SDC -> ASTRO COMPONENT MAPPER (CANVAS PAGE REGISTRY)
 * =============================================================================
 *
 * @file src/lib/sdcComponentMap.ts
 * @note Renamed from `canvasComponentMap.ts` to stay builder-agnostic across Drupal Canvas and Display Builder.
 * @description Central registry mapping Drupal 11 Canvas `component_id` strings
 *              (Single Directory Components and Blocks) to their corresponding
 *              Astro components.
 *
 * HOW THIS WORKS:
 * 1. Drupal Canvas exposes each page's layout via JSON:API at:
 *      `/jsonapi/canvas_page/canvas_page`
 * 2. Each component instance has a `component_id` such as:
 *      - `sdc.daisyui_sdc.daisy-hero-with-figure-slots`
 *      - `sdc.juc_sdc_drupal_module.group`
 *      - `sdc.sdc_animation_lottie.lottie-player`
 *      - `sdc.sdc_animation_gsap.gsap-card`
 *      - `block.webform_block`
 * 3. `src/components/SdcRenderer.astro` looks up each node's `component_id`
 *    in `CANVAS_COMPONENT_MAP`, transforms its props (via `mapProps` if provided),
 *    maps Drupal slot names to Astro slot names (via `slotMap`), and renders
 *    the matched Astro component recursively.
 *
 * HOW TO ADD A NEW DRUPAL SDC TO ASTRO:
 * 1. Import your Astro component below (from `daisyui-astro`, `juc-astro`, or `../components/...`).
 * 2. Add a new entry to `CANVAS_COMPONENT_MAP` keyed by the exact Drupal Canvas
 *    `component_id` (format: `sdc.<module_or_theme>.<component_machine_name>`).
 * 3. If the Drupal SDC defines slots whose names differ from Astro's `<slot />`
 *    names, add a `slotMap` (e.g. `{ content: 'default' }`).
 * 4. If any prop names or types need adjustment between Drupal and Astro, add a
 *    `mapProps` transformer function.
 */

// -----------------------------------------------------------------------------
// 1. IMPORT ASTRO COMPONENTS FROM CONSOLIDATED `juc-astro` (`juc_sdc` PARITY)
// -----------------------------------------------------------------------------
import {
  DaisyBadge,
  DaisyButton,
  DaisyCardPricing,
  DaisyCardTeaser,
  DaisyCardTestimonial,
  DaisyCardWithSlots,
  DaisyDivider,
  DaisyDrawer,
  DaisyHeroCentered,
  DaisyHeroWithFigure,
  DaisyHeroWithFigureSlots,
  DaisyList,
  Group,
  Heading,
  Section,
  Text,
  ThemeController,
  ThemeControllerCircles,
  ThemeControllerToggle,
} from 'juc-astro-components-node-module';

// -----------------------------------------------------------------------------
// 3. IMPORT LOCAL ASTRO COMPONENTS (CUSTOM ANIMATIONS & DRUPAL BLOCKS)
// -----------------------------------------------------------------------------
import LottiePlayer from '../components/LottiePlayer.astro';
import GsapCard from '../components/GsapCard.astro';
import DrupalWebformContact from '../components/DrupalWebformContact.astro';
// Ported from Drupal theme SDC (`web/themes/custom/irulan/components/animations/vertical-ticker/`)
import VerticalTicker from '../components/theme/animations/VerticalTicker.astro';

// Import Drupal types and URL helpers
import { resolveDrupalUrl, type CanvasComponentNode } from './drupal';

// -----------------------------------------------------------------------------
// 4. MAPPER TYPES & HELPER UTILITIES
// -----------------------------------------------------------------------------

/**
 * Declares which named-slot rendering pattern `SdcRenderer.astro` should use.
 *
 * Astro requires named `slot="..."` attributes to be direct static children of the
 * component tag, so components that check `Astro.slots.has(...)` declare their
 * named-slot layout explicitly here.
 */
export type CanvasSlotLayout =
  | 'default' // Only uses Astro's default <slot /> (or no slots at all)
  | 'section' // Uses `header`, default (`main`), and `footer` slots (juc_sdc_drupal_module:section)
  | 'card-actions' // Uses default slot + `actions` slot (daisyui_sdc:daisy-card-with-slots)
  | 'card-footer' // Uses default slot + `footer` slot (daisyui_sdc:daisy-card-pricing)
  | 'drawer'; // Uses `content`, `drawer_content`, `actions`, and default slots (daisyui_sdc:daisy-drawer)

/**
 * Registry entry linking one Drupal Canvas component ID to an Astro component.
 */
export interface CanvasComponentRegistryEntry {
  /** Astro component constructor (`.astro` default export). */
  component: any;
  /**
   * Maps Drupal SDC slot names (keys) to Astro slot names (values).
   * Any Drupal slot not listed falls back to `'default'`.
   */
  slotMap?: Record<string, string>;
  /**
   * Declares which named slots `SdcRenderer.astro` needs to wire up.
   * Defaults to `'default'` when omitted.
   */
  slotLayout?: CanvasSlotLayout;
  /**
   * Optional prop transformer to reconcile differences between Drupal Canvas
   * `inputs_resolved` keys/values and Astro component `Props`.
   */
  mapProps?: (inputs: Record<string, any>, node: CanvasComponentNode) => Record<string, any>;
}

/**
 * Strips `null`, `undefined`, and empty-string values from a prop object so
 * Astro components fall back cleanly to their built-in default prop values.
 *
 * @param inputs - Raw normalized inputs from Drupal Canvas
 * @returns Shallow copy containing only defined, non-null values
 */
function cleanEmptyProps(inputs: Record<string, any>): Record<string, any> {
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(inputs)) {
    if (value !== null && value !== undefined && value !== '') {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

/**
 * Coerces a heading level value (which Drupal may emit as `"2"` or `2`)
 * into a valid numeric heading level (`1`..`6`), or `undefined` if invalid.
 *
 * @param value - Raw heading level from Drupal inputs
 * @returns Integer 1..6 or undefined
 */
function coerceHeadingLevel(value: any): 1 | 2 | 3 | 4 | 5 | 6 | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const parsed = Number(value);
  if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 6) {
    return parsed as 1 | 2 | 3 | 4 | 5 | 6;
  }
  return undefined;
}

// -----------------------------------------------------------------------------
// 5. MASTER DRUPAL SDC / BLOCK -> ASTRO COMPONENT REGISTRY
// -----------------------------------------------------------------------------

/**
 * Maps Drupal Canvas `component_id` strings to their Astro component definitions.
 *
 * Key format emitted by Drupal Canvas JSON:API:
 *  - Single Directory Components: `sdc.<provider>.<component-name>`
 *  - Drupal Blocks:               `block.<plugin_id>`
 */
export const CANVAS_COMPONENT_MAP: Record<string, CanvasComponentRegistryEntry> = {
  // ===========================================================================
  // DAISYUI SDCs (`juc_sdc/components/daisyui` -> `juc-astro`)
  // ===========================================================================

  'sdc.juc_sdc_drupal_module.daisy-badge': {
    component: DaisyBadge,
    slotMap: { content: 'default' },
  },

  'sdc.juc_sdc_drupal_module.daisy-button': {
    component: DaisyButton,
  },

  'sdc.juc_sdc_drupal_module.daisy-card-pricing': {
    component: DaisyCardPricing,
    slotLayout: 'card-footer',
    slotMap: { footer: 'footer' },
  },

  'sdc.juc_sdc_drupal_module.daisy-card-teaser': {
    component: DaisyCardTeaser,
    mapProps: (inputs) => {
      const props = cleanEmptyProps(inputs);
      // Ensure heading level is passed as a number (2..6) for DaisyCardTeaser
      const level = coerceHeadingLevel(props.level);
      if (level !== undefined) {
        props.level = level;
      }
      return props;
    },
  },

  'sdc.juc_sdc_drupal_module.daisy-card-testimonial': {
    component: DaisyCardTestimonial,
  },

  'sdc.juc_sdc_drupal_module.daisy-card-with-slots': {
    component: DaisyCardWithSlots,
    slotLayout: 'card-actions',
    slotMap: {
      content: 'default',
      actions: 'actions',
    },
  },

  'sdc.juc_sdc_drupal_module.daisy-divider': {
    component: DaisyDivider,
    slotMap: { content: 'default' },
  },

  'sdc.juc_sdc_drupal_module.daisy-drawer': {
    component: DaisyDrawer,
    slotLayout: 'drawer',
    slotMap: {
      content: 'content',
      drawer_content: 'drawer_content',
      actions: 'actions',
    },
  },

  'sdc.juc_sdc_drupal_module.daisy-hero-centered': {
    component: DaisyHeroCentered,
    slotMap: { content: 'default' },
    mapProps: (inputs) => {
      const props = cleanEmptyProps(inputs);
      // Ensure title_level is a numeric 1..6 value
      const titleLevel = coerceHeadingLevel(props.title_level);
      if (titleLevel !== undefined) {
        props.title_level = titleLevel;
      }
      return props;
    },
  },

  'sdc.juc_sdc_drupal_module.daisy-hero-with-figure': {
    component: DaisyHeroWithFigure,
    mapProps: (inputs) => {
      const props = cleanEmptyProps(inputs);
      const titleLevel = coerceHeadingLevel(props.title_level);
      if (titleLevel !== undefined) {
        props.title_level = titleLevel;
      }
      return props;
    },
  },

  'sdc.juc_sdc_drupal_module.daisy-hero-with-figure-slots': {
    component: DaisyHeroWithFigureSlots,
    slotMap: { content: 'default' },
  },

  'sdc.juc_sdc_drupal_module.daisy-list': {
    component: DaisyList,
  },

  'sdc.juc_sdc_drupal_module.theme_controller': {
    component: ThemeController,
  },

  'sdc.juc_sdc_drupal_module.theme_controller_circles': {
    component: ThemeControllerCircles,
  },

  'sdc.juc_sdc_drupal_module.theme_controller_toggle': {
    component: ThemeControllerToggle,
  },

  // ===========================================================================
  // JUC LAYOUT & TYPOGRAPHY SDCs (`juc_sdc` -> `juc-astro`)
  // ===========================================================================

  'sdc.juc_sdc_drupal_module.group': {
    component: Group,
    // Drupal SDC `juc_sdc_drupal_module:group` places children inside `group_slot`,
    // whereas `juc-astro` Group renders them via its default `<slot />`.
    slotMap: { group_slot: 'default' },
  },

  'sdc.juc_sdc_drupal_module.heading': {
    component: Heading,
    mapProps: (inputs) => {
      const props = cleanEmptyProps(inputs);
      const level = coerceHeadingLevel(props.level);
      if (level !== undefined) {
        props.level = level;
      }
      return props;
    },
  },

  'sdc.juc_sdc_drupal_module.text': {
    component: Text,
  },

  'sdc.juc_sdc_drupal_module.section': {
    component: Section,
    slotLayout: 'section',
    // Map Drupal `juc_sdc_drupal_module:section` slot names to `juc-astro` Section slots
    slotMap: {
      header_slot: 'header',
      main_slot: 'default',
      footer_slot: 'footer',
    },
  },

  // ===========================================================================
  // CUSTOM ANIMATION SDCs (`sdc_animation_*` -> `src/components/`)
  // ===========================================================================

  'sdc.sdc_animation_lottie.lottie-player': {
    component: LottiePlayer,
    mapProps: (inputs) => {
      const props = cleanEmptyProps(inputs);

      // Resolve Drupal-relative Lottie JSON paths so the browser loads them cleanly
      // on the decoupled Astro frontend without CORS or 404 failures.
      if (typeof props.lottie_url === 'string') {
        if (props.lottie_url.endsWith('/sample-lottie.json')) {
          // Use the local bundled sample animation in `astro/public/sample-lottie.json`
          props.lottie_url = '/sample-lottie.json';
        } else if (
          props.lottie_url.startsWith('/sites/') ||
          props.lottie_url.startsWith('/modules/') ||
          props.lottie_url.startsWith('/themes/')
        ) {
          // Resolve any other Drupal-hosted Lottie file to the full Drupal origin URL
          props.lottie_url = resolveDrupalUrl(props.lottie_url) || props.lottie_url;
        }
      }

      // Coerce numeric speed value if Drupal serialized it as a string
      if (props.speed !== undefined) {
        const speedNum = Number(props.speed);
        if (!Number.isNaN(speedNum)) {
          props.speed = speedNum;
        }
      }

      return props;
    },
  },

  'sdc.sdc_animation_gsap.gsap-card': {
    component: GsapCard,
    mapProps: (inputs) => {
      const props = cleanEmptyProps(inputs);
      // Coerce numeric animation duration if Drupal serialized it as a string
      if (props.duration !== undefined) {
        const durationNum = Number(props.duration);
        if (!Number.isNaN(durationNum)) {
          props.duration = durationNum;
        }
      }
      return props;
    },
  },

  'sdc.irulan.vertical-ticker': {
    component: VerticalTicker,
  },

  // ===========================================================================
  // DRUPAL BLOCK PLUGINS (`block.*` -> `src/components/`)
  // ===========================================================================

  'block.webform_block': {
    component: DrupalWebformContact,
    mapProps: (inputs) => {
      const props: Record<string, any> = {};
      // Only override the default form heading if Drupal explicitly configured a visible label
      if (inputs.label && inputs.label_display !== '0' && inputs.label_display !== false) {
        props.title = inputs.label;
      }
      return props;
    },
  },
};

// -----------------------------------------------------------------------------
// 6. LOOKUP & PROP / SLOT RESOLUTION HELPERS
// -----------------------------------------------------------------------------

/**
 * Normalizes a Drupal component identifier so both Canvas dot-notation
 * (`sdc.daisyui_sdc.daisy-divider`) and classic SDC colon-notation
 * (`daisyui_sdc:daisy-divider`) resolve to the same registry entry.
 *
 * @param componentId - Component ID from Drupal Canvas JSON:API
 * @returns Matching registry entry or `undefined` if not yet mapped
 */
export function resolveCanvasComponent(componentId: string): CanvasComponentRegistryEntry | undefined {
  if (!componentId) return undefined;

  // 1. Direct exact lookup (covers `sdc.<provider>.<name>` and `block.<plugin>`)
  if (CANVAS_COMPONENT_MAP[componentId]) {
    return CANVAS_COMPONENT_MAP[componentId];
  }

  // 2. Fallback: convert colon SDC syntax `provider:component` -> `sdc.provider.component`
  if (componentId.includes(':') && !componentId.startsWith('sdc.')) {
    const [provider, name] = componentId.split(':');
    const canonicalId = `sdc.${provider}.${name}`;
    if (CANVAS_COMPONENT_MAP[canonicalId]) {
      return CANVAS_COMPONENT_MAP[canonicalId];
    }
  }

  return undefined;
}

/**
 * Prepares the final props object to spread onto an Astro component.
 * Uses the registry entry's custom `mapProps` transformer if defined,
 * otherwise strips empty/null fields so Astro defaults apply cleanly.
 *
 * @param entry - Matched registry entry from `CANVAS_COMPONENT_MAP`
 * @param node - Normalized Canvas component node
 * @returns Props object ready for `<Component {...props} />`
 */
export function resolveCanvasComponentProps(
  entry: CanvasComponentRegistryEntry,
  node: CanvasComponentNode
): Record<string, any> {
  if (entry.mapProps) {
    return entry.mapProps(node.inputs, node);
  }
  return cleanEmptyProps(node.inputs);
}

/**
 * Regroups a node's Drupal-slotted children (`node.childrenBySlot`) into Astro
 * slot buckets using the registry entry's `slotMap`.
 *
 * Any Drupal slot not explicitly listed in `slotMap` is routed to `'default'`,
 * ensuring nested children are never silently dropped.
 *
 * @param entry - Matched registry entry from `CANVAS_COMPONENT_MAP`
 * @param node - Normalized Canvas component node
 * @returns Children grouped by Astro slot name (`default`, `header`, `footer`, `actions`, etc.)
 */
export function groupChildrenByAstroSlot(
  entry: CanvasComponentRegistryEntry,
  node: CanvasComponentNode
): Record<string, CanvasComponentNode[]> {
  const astroSlots: Record<string, CanvasComponentNode[]> = {
    default: [],
  };

  const slotMap = entry.slotMap || {};

  for (const [drupalSlot, children] of Object.entries(node.childrenBySlot || {})) {
    if (!Array.isArray(children) || children.length === 0) continue;

    // Look up the corresponding Astro slot name, defaulting to `'default'`
    const targetAstroSlot = slotMap[drupalSlot] || 'default';
    if (!astroSlots[targetAstroSlot]) {
      astroSlots[targetAstroSlot] = [];
    }
    astroSlots[targetAstroSlot].push(...children);
  }

  return astroSlots;
}
