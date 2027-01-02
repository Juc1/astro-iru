/**
 * =============================================================================
 * UNIVERSAL DRUPAL CLIENT FOR `json_normaliser_for_astro` (SITE-AGNOSTIC)
 * =============================================================================
 *
 * @file src/lib/drupal.ts
 * @description Reusable, zero-normalisation TypeScript client connecting any
 *              Astro frontend to a Drupal 10/11 backend running the custom
 *              `json_normaliser_for_astro` module (plus Drupal Core's native
 *              Linkset Menu API).
 *
 * ZERO SITE-SPECIFIC CODE:
 * - Contains NO hardcoded content types (no `article`, `animation`, `portfolio`)
 *   and NO hardcoded field names.
 * - Contains NO client-side JSON:API `included[]` joins, URL/HTML image
 *   rewriting, Canvas tree construction, or pagination loops — all of that is
 *   handled server-side by Drupal's `json_normaliser_for_astro` module.
 * - Drop this exact file into any future Drupal-to-Astro project!
 *
 * ENDPOINTS CONSUMED:
 * 1. `GET /api/astro/canvas-pages`         -> All published Canvas pages + trees
 * 2. `GET /api/astro/canvas-pages/{id}`    -> Single published Canvas page
 * 3. `GET /api/astro/nodes`                -> Dynamic discovery of content types
 * 4. `GET /api/astro/nodes/{bundle}`       -> All published nodes of any bundle
 * 5. `GET /api/astro/nodes/{bundle}/{nid}` -> Single published node
 * 6. `GET /system/menu/{menu}/linkset`     -> Drupal Core Decoupled Menus API
 */

// =============================================================================
// 1. CORE CONFIGURATION & ENVIRONMENT
// =============================================================================

/**
 * Base URL of the Drupal 10/11 backend (no trailing slash).
 * Reads `DRUPAL_BASE_URL` from `astro/.env` locally (`http://irulan.ddev.site`)
 * or Cloudflare Workers Builds env vars in production (`https://cms.irulan.media`
 * after the domain cutover moving Astro to `https://irulan.media`).
 */
export const DRUPAL_BASE_URL: string = (
  import.meta.env.DRUPAL_BASE_URL || 'https://cms.irulan.media'
).replace(/\/+$/, '');

/**
 * Converts a relative Drupal asset path (e.g. `/modules/...` or `/sites/default/files/...`)
 * into an absolute URL pointing to `DRUPAL_BASE_URL`, leaving already-absolute URLs untouched.
 *
 * Useful for component-level asset paths such as Lottie JSON files referenced in
 * `sdcComponentMap.ts`.
 */
export function resolveDrupalUrl(url: string | undefined | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('//')) {
    return url;
  }
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  return `${DRUPAL_BASE_URL}${cleanPath}`;
}

// =============================================================================
// 2. UNIVERSAL TYPES (CANVAS, SCHEMA-DRIVEN NODES, AND MENUS)
// =============================================================================

/**
 * Standard collection response envelope returned by `json_normaliser_for_astro`.
 */
export interface AstroApiCollectionResponse<T> {
  /** Pre-normalised array of entities ready for Astro consumption. */
  data: T[];
  /** Diagnostic & pagination metadata emitted by Drupal. */
  meta?: {
    bundle?: string;
    count?: number;
    total?: number;
    limit?: number;
    offset?: number;
    sort?: string;
    apiVersion?: string;
    entityType?: string;
    canvasAvailable?: boolean;
  };
}

/**
 * Standard single-entity response envelope returned by `json_normaliser_for_astro`.
 */
export interface AstroApiSingleResponse<T> {
  /** Pre-normalised entity object ready for Astro consumption. */
  data: T;
  /** Diagnostic metadata emitted by Drupal. */
  meta?: {
    bundle?: string;
    apiVersion?: string;
    entityType?: string;
  };
}

/**
 * Recursive tree node representing one Drupal Canvas component instance
 * and all of its nested slot children (pre-built by Drupal).
 */
export interface CanvasComponentNode {
  /** Unique UUID of this component instance. */
  uuid: string;
  /** Full Drupal plugin ID (e.g. `sdc.juc_sdc.heading`, `block.webform_block`). */
  componentId: string;
  /** Parent component UUID, or `null` for top-level root components. */
  parentUuid: string | null;
  /** Named slot on the parent component, or `null` for root components. */
  slot: string | null;
  /** Optional editor label set inside Drupal Canvas. */
  label?: string | null;
  /** Pre-normalised component props (resolved media URLs, rewritten HTML). */
  inputs: Record<string, any>;
  /** Direct child component nodes grouped by their Drupal slot name. */
  childrenBySlot: Record<string, CanvasComponentNode[]>;
}

/**
 * Pre-normalised Drupal Canvas Page entity returned by `/api/astro/canvas-pages`.
 */
export interface CanvasPage {
  /** Drupal entity UUID. */
  id: string;
  /** Numeric Drupal Canvas page ID. */
  internalId: number;
  /** Page title. */
  title: string;
  /** Optional meta description. */
  description: string;
  /** Clean route slug without leading/trailing slashes (e.g. `services`). */
  slug: string;
  /** Original Drupal path alias with leading slash (e.g. `/services`). */
  pathAlias: string;
  /** ISO 8601 creation timestamp. */
  created: string;
  /** ISO 8601 last-updated timestamp. */
  changed: string;
  /** Ordered root-level Canvas component nodes with nested `childrenBySlot`. */
  tree: CanvasComponentNode[];
}

/**
 * Content type summary returned by `GET /api/astro/nodes`.
 */
export interface AstroNodeBundleSummary {
  /** Drupal content type machine name (e.g. `article`, `portfolio`). */
  bundle: string;
  /** Human-readable content type label. */
  label: string;
  /** Content type description from Drupal configuration. */
  description: string;
  /** Number of published, publicly accessible nodes of this content type. */
  publishedCount: number;
  /** Ready-to-fetch endpoint path (e.g. `/api/astro/nodes/article`). */
  endpoint: string;
}

/**
 * Normalised Drupal `image` field value emitted by `FieldNormaliser`.
 */
export interface AstroImageField {
  url: string;
  alt: string;
  title: string;
  width: number | null;
  height: number | null;
  filename: string;
  mimeType: string;
}

/**
 * Normalised Drupal `file` field value emitted by `FieldNormaliser`.
 */
export interface AstroFileField {
  url: string;
  description: string;
  filename: string;
  mimeType: string;
  size: number;
}

/**
 * Normalised Drupal `taxonomy_term` entity reference emitted by `FieldNormaliser`.
 */
export interface AstroTaxonomyTerm {
  id: string;
  tid: number;
  name: string;
  vocabulary: string;
}

/**
 * Normalised Drupal `link` field value emitted by `FieldNormaliser`.
 */
export interface AstroLinkField {
  uri: string;
  title: string;
}

/**
 * Universal pre-normalised Drupal Node returned by `/api/astro/nodes/{bundle}`.
 * Works identically for ANY Drupal content type on ANY site.
 */
export interface AstroNode<TFields = Record<string, any>> {
  /** Drupal entity UUID. */
  id: string;
  /** Numeric Drupal node ID. */
  nid: number;
  /** Content type machine name (e.g. `article`, `animation`, `portfolio`). */
  bundle: string;
  /** Node title. */
  title: string;
  /** Clean route slug (Pathauto alias trimmed of slashes, or title fallback). */
  slug: string;
  /** Original Drupal URL alias with leading slash (e.g. `/blog/my-post`). */
  pathAlias: string;
  /** Entity language code (e.g. `en`). */
  langcode: string;
  /** ISO 8601 creation timestamp. */
  created: string;
  /** ISO 8601 last-updated timestamp. */
  changed: string;
  /** Human-readable creation date formatted by Drupal (e.g. `November 15, 2026`). */
  formattedDate: string;
  /** Schema-driven map of all public bundle fields keyed by Drupal field name. */
  fields: TFields;
}

/**
 * Optional query parameters accepted by `GET /api/astro/nodes/{bundle}`.
 */
export interface AstroNodeQueryOptions {
  sort?: '-created' | 'created' | '-changed' | 'changed' | 'title' | '-title' | 'nid' | '-nid';
  limit?: number;
  offset?: number;
}

/**
 * Navigation item returned by Drupal Core's Linkset Menu API (RFC 9264).
 */
export interface MenuItem {
  /** Unique menu link identifier or URL path. */
  id: string;
  /** Human-readable menu title (e.g. `Services`, `Portfolio`). */
  title: string;
  /** Resolved relative URL or route path (e.g. `/services`, `/animations`). */
  url: string;
  /** Optional hierarchy level path for nested sub-menus. */
  hierarchy?: string[];
}

// =============================================================================
// 3. SHARED TRANSPORT LAYER (BUILD CACHE, DIAGNOSTICS, FAIL-FAST PROTECTION)
// =============================================================================

/**
 * In-memory request cache used ONLY during static production builds (`astro build`).
 *
 * - During `astro build` (`!import.meta.env.DEV`), shared components such as
 *   `HeaderMenu.astro` request the same Drupal endpoint once per generated page.
 *   Caching the in-flight Promise collapses an entire static build to ~1 HTTP
 *   request per unique endpoint, preventing origin rate-limit / Bot Protection
 *   bursts and speeding up Cloudflare Workers Builds.
 * - During `astro dev` (`import.meta.env.DEV`), caching is bypassed so browser
 *   refreshes always show live edits immediately from local DDEV Drupal.
 */
const buildFetchCache = new Map<string, Promise<any>>();

/**
 * Abort static production builds (`astro build`) immediately on Drupal HTTP or
 * network failures so Cloudflare Workers Builds keeps the previous working
 * deployment live instead of overwriting the site with empty pages.
 * In local dev (`astro dev`), log warnings and fall back to `null` / `[]`.
 */
const FAIL_ON_DRUPAL_ERROR = !import.meta.env.DEV;

/**
 * Standard browser User-Agent header so origin bot-protection firewalls
 * (e.g. Imunify360 on Cloudways) do not flag headless CI fetch requests.
 */
const BROWSER_USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

/**
 * Formats diagnostic metadata (`server`, `cf-mitigated`, `cf-ray`, body snippet)
 * from a failed HTTP response so CI build logs pinpoint the failure source fast.
 */
async function formatHttpErrorDetails(response: Response): Promise<string> {
  const server = response.headers.get('server') || 'unknown';
  const cfMitigated = response.headers.get('cf-mitigated');
  const cfRay = response.headers.get('cf-ray');

  let bodySnippet = '';
  try {
    const rawText = await response.text();
    const cleanText = rawText.replace(/\s+/g, ' ').trim();
    if (cleanText) {
      bodySnippet = cleanText.length > 200 ? `${cleanText.slice(0, 200)}...` : cleanText;
    }
  } catch {
    // Ignore body read errors on aborted or empty streams.
  }

  const parts = [`server=${server}`];
  if (cfMitigated) parts.push(`cf-mitigated=${cfMitigated}`);
  if (cfRay) parts.push(`cf-ray=${cfRay}`);
  if (bodySnippet) parts.push(`body="${bodySnippet}"`);

  return parts.join(' | ');
}

/**
 * Generic JSON fetch wrapper for `json_normaliser_for_astro` endpoints.
 *
 * @param endpoint - Relative path (e.g. `/api/astro/nodes/article`) or full URL
 * @param acceptHeader - HTTP `Accept` header (defaults to `application/json`)
 * @returns Parsed JSON response payload, or `null` on failure in dev mode
 */
export async function fetchAstroApi<T = any>(
  endpoint: string,
  acceptHeader: string = 'application/json'
): Promise<T | null> {
  const url = endpoint.startsWith('http') ? endpoint : `${DRUPAL_BASE_URL}${endpoint}`;
  const cacheKey = `${acceptHeader}:${url}`;

  if (!import.meta.env.DEV && buildFetchCache.has(cacheKey)) {
    return buildFetchCache.get(cacheKey)!;
  }

  const requestPromise = (async (): Promise<T | null> => {
    try {
      const response = await fetch(url, {
        headers: {
          'Accept': acceptHeader,
          'User-Agent': BROWSER_USER_AGENT,
        },
      });

      if (!response.ok) {
        const details = await formatHttpErrorDetails(response);
        const message = `[Drupal Astro API Error] ${response.status} ${response.statusText} for ${url} (${details})`;
        if (FAIL_ON_DRUPAL_ERROR) {
          throw new Error(message);
        }
        console.warn(message);
        return null;
      }

      return (await response.json()) as T;
    } catch (error) {
      if (FAIL_ON_DRUPAL_ERROR) {
        throw error instanceof Error
          ? error
          : new Error(`[Drupal Astro API Error] Failed to fetch ${url}: ${String(error)}`);
      }
      console.error(`[Drupal Astro API Error] Failed to fetch ${url}:`, error);
      return null;
    }
  })();

  if (!import.meta.env.DEV) {
    buildFetchCache.set(cacheKey, requestPromise);
  }

  return requestPromise;
}

// =============================================================================
// 4. DRUPAL CANVAS PAGES (`/api/astro/canvas-pages`)
// =============================================================================

/**
 * Fetches all published, pre-normalised Drupal Canvas pages (with nested
 * component trees already built by Drupal).
 */
export async function getCanvasPages(): Promise<CanvasPage[]> {
  const payload = await fetchAstroApi<AstroApiCollectionResponse<CanvasPage>>(
    '/api/astro/canvas-pages'
  );
  return Array.isArray(payload?.data) ? payload.data : [];
}

/**
 * Fetches a single published, pre-normalised Drupal Canvas page by numeric ID.
 */
export async function getCanvasPageById(internalId: number): Promise<CanvasPage | null> {
  const payload = await fetchAstroApi<AstroApiSingleResponse<CanvasPage>>(
    `/api/astro/canvas-pages/${internalId}`
  );
  return payload?.data ?? null;
}

// =============================================================================
// 5. SCHEMA-DRIVEN DRUPAL NODES (`/api/astro/nodes/{bundle}`)
// =============================================================================

/**
 * Dynamically discovers every exposed Drupal node content type on the backend.
 */
export async function getNodeBundles(): Promise<AstroNodeBundleSummary[]> {
  const payload = await fetchAstroApi<AstroApiCollectionResponse<AstroNodeBundleSummary>>(
    '/api/astro/nodes'
  );
  return Array.isArray(payload?.data) ? payload.data : [];
}

/**
 * Fetches all published, pre-normalised nodes of ANY Drupal content type.
 *
 * Example:
 * ```ts
 * const articles = await getNodes('article', { sort: '-created' });
 * const portfolios = await getNodes('portfolio');
 * ```
 *
 * @param bundle - Drupal content type machine name (e.g. `article`, `portfolio`)
 * @param options - Optional sort / pagination parameters
 */
export async function getNodes<TFields = Record<string, any>>(
  bundle: string,
  options: AstroNodeQueryOptions = {}
): Promise<AstroNode<TFields>[]> {
  const params = new URLSearchParams();
  if (options.sort) params.set('sort', options.sort);
  if (options.limit !== undefined) params.set('limit', String(options.limit));
  if (options.offset !== undefined) params.set('offset', String(options.offset));

  const query = params.toString();
  const endpoint = `/api/astro/nodes/${encodeURIComponent(bundle)}${query ? `?${query}` : ''}`;

  const payload = await fetchAstroApi<AstroApiCollectionResponse<AstroNode<TFields>>>(endpoint);
  return Array.isArray(payload?.data) ? payload.data : [];
}

/**
 * Fetches a single published, pre-normalised node by bundle and numeric NID.
 */
export async function getNodeById<TFields = Record<string, any>>(
  bundle: string,
  nid: number
): Promise<AstroNode<TFields> | null> {
  const endpoint = `/api/astro/nodes/${encodeURIComponent(bundle)}/${nid}`;
  const payload = await fetchAstroApi<AstroApiSingleResponse<AstroNode<TFields>>>(endpoint);
  return payload?.data ?? null;
}

// =============================================================================
// 6. DRUPAL CORE LINKSET MENUS (`/system/menu/{menu_name}/linkset`)
// =============================================================================

/**
 * Fetches site navigation dynamically from Drupal Core's native Decoupled Menus
 * Linkset API (RFC 9264). Requires zero contrib modules and returns pre-sorted,
 * path-alias-resolved menu items.
 *
 * @param menuName - Drupal menu machine name (defaults to `'main'`)
 */
export async function getMainMenu(menuName: string = 'main'): Promise<MenuItem[]> {
  const data = await fetchAstroApi<any>(
    `/system/menu/${encodeURIComponent(menuName)}/linkset`,
    'application/linkset+json, application/json'
  );

  const items = data?.linkset?.[0]?.item;
  if (!Array.isArray(items)) {
    return [];
  }

  return items.map((item: any, index: number) => ({
    id: item.href || String(index),
    title: item.title || '',
    url: item.href || '#',
    hierarchy: Array.isArray(item.hierarchy) ? item.hierarchy : undefined,
  }));
}
