/**
 * =============================================================================
 * REUSABLE DRUPAL JSON:API CLIENT & NORMALIZER TEMPLATE (IRULAN PROJECT)
 * =============================================================================
 * 
 * File: src/lib/drupal-starter.template.ts
 * Purpose: Universal, production-ready TypeScript client and normalization layer
 *          connecting the Astro frontend to the Drupal 11 backend (Irulan) via JSON:API.
 * 
 * Configured using findings from the Drupal Site Audit Report:
 *   - Generated: 2026-11-11
 *   - Drupal Core: 11.4.12
 *   - PHP: 8.3.30
 *   - Database: MariaDB (mysql)
 *   - Default Theme: irulan (SDC provider)
 *   - Total Content Nodes: 93 nodes across 5 content types
 * 
 * How to use for this project:
 *   1. This file contains all calibrated types and endpoints for the Irulan Drupal site.
 *   2. Copy or import from this file into `src/lib/drupal.ts` when building pages.
 *   3. Ensure `DRUPAL_BASE_URL` is configured in your `.env` (defaults to https://irulan.ddev.site).
 * 
 * =============================================================================
 * DETECTED DRUPAL SITE CONFIGURATION (FROM AUDIT REPORT)
 * =============================================================================
 * 
 * 1. BACKEND ORIGIN:
 *    - Development: "https://irulan.ddev.site"
 *    - Production: Configurable via DRUPAL_BASE_URL in .env / Cloudflare Pages
 * 
 * 2. CONTENT TYPES & NODES (Audit Section 2):
 *    - `node/page` (Basic page) - 42 nodes
 *        * Attributes: title, body (text_with_summary), path.alias
 *    - `node/animation` (Animation) - 27 nodes
 *        * Attributes: title, body, field_daisyui_theme (list_string), path.alias
 *        * Relationships: field_thumbnail (file--file), field_tax (taxonomy_term--tags)
 *    - `node/article` (Article / Blog) - 15 nodes
 *        * Attributes: title, body, path.alias, created
 *        * Relationships: field_image (file--file), field_my_photoswipe (file--file), field_tags
 *    - `node/portfolio` (Portfolio) - 7 nodes
 *        * Attributes: title, field_description (text_long), field_link (link), path.alias
 *        * Relationships: field_image (file--file)
 *    - `node/video_tag` (Video tag) - 2 nodes
 *        * Attributes: title, body, path.alias
 *        * Relationships: field_video_file (file--file)
 * 
 * 3. FILE & MEDIA ARCHITECTURE:
 *    - In this installation, image and file fields (field_image, field_thumbnail,
 *      field_video_file, field_my_photoswipe) point directly to `file--file` entities
 *      rather than nested media entities. The helper `resolveFileUrl()` supports both direct
 *      file references and media wrappers.
 *    - Include parameter for queries:
 *        * Articles: `?include=field_image,field_tags`
 *        * Animations: `?include=field_thumbnail,field_tax`
 *        * Portfolio: `?include=field_image`
 *        * Video Tags: `?include=field_video_file`
 * 
 * 4. ROUTING & PATHAUTO:
 *    - Clean path aliases are stored in `attributes.path.alias`.
 *    - Article slugs: strip leading `/` and `/blog/` prefix when matching blog routes.
 *    - Static pages / generic routes: match against sanitized `path.alias`.
 * 
 * 5. MENUS & TAXONOMY (Audit Section 6):
 *    - Menus: `main` (4 links active)
 *    - Vocabularies: `tags` (2 terms), `logo_colour` (1 term)
 * 
 * =============================================================================
 * TABLE OF CONTENTS:
 *   1. Core Configuration & Environment
 *   2. Universal Helper Utilities (File resolution, Media, HTML image rewriter, Fetcher)
 *   3. Entity Interfaces & Normalizers (Animation, Article, Page, Portfolio, VideoTag)
 *   4. Exported Data Fetching Functions (Called by Astro pages & getStaticPaths)
 * =============================================================================
 */

// =============================================================================
// 1. CORE CONFIGURATION & ENVIRONMENT
// =============================================================================

/**
 * Base URL of the Drupal 11 backend.
 * Reads from `.env` in local development (`DRUPAL_BASE_URL=http://irulan.ddev.site`)
 * or Cloudflare environment variables in production. Falls back to the live
 * Cloudways Drupal site (`https://irulan.media`) so cloud builds work even if
 * `DRUPAL_BASE_URL` is not explicitly set.
 * Strips any trailing slashes to prevent double-slash path errors.
 */
export const DRUPAL_BASE_URL: string = (
  import.meta.env.DRUPAL_BASE_URL || 'https://irulan.media'
).replace(/\/+$/, '');

// =============================================================================
// 2. UNIVERSAL HELPER UTILITIES
// =============================================================================

/**
 * Converts any relative Drupal path (e.g. `/sites/default/files/image.jpg`)
 * into an absolute URL pointing to the Drupal host.
 * 
 * @param url - Relative path or absolute URL
 * @returns Fully qualified absolute URL or undefined
 */
export function resolveDrupalUrl(url: string | undefined | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  return `${DRUPAL_BASE_URL}${cleanPath}`;
}

/**
 * Rewrites relative image paths inside Drupal WYSIWYG / CKEditor HTML bodies
 * so that embedded `src="/sites/default/files/..."` tags point to the Drupal host.
 * 
 * @param html - Formatted HTML string from Drupal body / long-text fields
 * @returns Sanitized HTML string with absolute image source URLs
 */
export function rewriteHtmlImages(html: string | undefined | null): string {
  if (!html) return '';
  return html.replace(
    /src=["'](\/sites\/default\/files\/[^"']+)["']/g,
    `src="${DRUPAL_BASE_URL}$1"`
  );
}

/**
 * Universal file entity resolver.
 * Handles both direct file references (type `file--file`, common in Irulan)
 * and nested Media entity references (`media--image` -> `file--file`).
 * 
 * @param relationshipData - The relationship object from the node (e.g. `relationships.field_image.data`)
 * @param included - The raw JSON:API `included` array
 * @returns Absolute URL to the file or undefined
 */
export function resolveFileUrl(
  relationshipData: { id?: string; type?: string } | undefined | null,
  included: any[] = []
): string | undefined {
  if (!relationshipData?.id || !Array.isArray(included)) {
    return undefined;
  }

  // Case A: The relationship directly references a file entity (type: 'file--file')
  if (relationshipData.type === 'file--file') {
    const fileEntity = included.find(
      (item) => item.id === relationshipData.id && item.type === 'file--file'
    );
    if (fileEntity?.attributes?.uri?.url) {
      return resolveDrupalUrl(fileEntity.attributes.uri.url);
    }
  }

  // Case B: The relationship references a Media entity (type: 'media--image', etc.)
  if (relationshipData.type?.startsWith('media--')) {
    const mediaEntity = included.find(
      (item) => item.id === relationshipData.id && item.type === relationshipData.type
    );
    if (mediaEntity?.relationships) {
      // Common media-to-file field names in Drupal
      const mediaFileRef =
        mediaEntity.relationships.field_media_image?.data ||
        mediaEntity.relationships.field_media_file?.data ||
        mediaEntity.relationships.field_media_video_file?.data ||
        mediaEntity.relationships.image?.data;

      if (mediaFileRef?.id) {
        const fileEntity = included.find(
          (item) => item.id === mediaFileRef.id && item.type === 'file--file'
        );
        if (fileEntity?.attributes?.uri?.url) {
          return resolveDrupalUrl(fileEntity.attributes.uri.url);
        }
      }
    }
  }

  return undefined;
}

/**
 * Resolves an entity reference taxonomy term from the JSON:API `included` array.
 * 
 * @param termRelationship - The relationship data pointing to a taxonomy term
 * @param included - The raw JSON:API `included` array
 * @returns Object with term name and id, or undefined
 */
export function resolveTaxonomyTerm(
  termRelationship: { id?: string; type?: string } | undefined | null,
  included: any[] = []
): { id: string; name: string } | undefined {
  if (!termRelationship?.id || !Array.isArray(included)) {
    return undefined;
  }

  const termEntity = included.find(
    (item) => item.id === termRelationship.id && item.type?.startsWith('taxonomy_term--')
  );

  if (termEntity) {
    return {
      id: termEntity.id,
      name: termEntity.attributes?.name || 'Uncategorized',
    };
  }

  return undefined;
}

/**
 * Robust JSON:API fetch wrapper with error logging and status verification.
 * 
 * @param endpoint - Full URL or relative endpoint path (e.g. `/jsonapi/node/article`)
 * @returns Parsed JSON response payload or null on failure
 */
export async function fetchJsonApi<T = any>(endpoint: string): Promise<T | null> {
  const url = endpoint.startsWith('http') ? endpoint : `${DRUPAL_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/vnd.api+json',
        'User-Agent': 'Astro-Decoupled-Frontend/1.0',
      },
    });

    if (!response.ok) {
      console.warn(`[Drupal API Warning] ${response.status} ${response.statusText} for ${url}`);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error(`[Drupal API Error] Failed to fetch ${url}:`, error);
    return null;
  }
}

// =============================================================================
// 3. ENTITY INTERFACES & NORMALIZERS (CALIBRATED FOR IRULAN)
// =============================================================================

/**
 * Interface representing a Basic Page node (`node/page` - 42 nodes).
 */
export interface BasicPage {
  id: string;
  nid: number;
  title: string;
  slug: string;
  bodyHtml: string;
  created: string;
}

/**
 * Interface representing an Animation node (`node/animation` - 27 nodes).
 * Contains DaisyUI theme references, interactive SVG/GSAP animation metadata,
 * taxonomy tags, and preview thumbnails.
 */
export interface AnimationItem {
  id: string;
  nid: number;
  title: string;
  slug: string;
  bodyHtml: string;
  theme?: string;
  thumbnailUrl?: string;
  thumbnailAlt?: string;
  category?: { id: string; name: string };
  created: string;
  formattedDate: string;
}

/**
 * Interface representing an Article node (`node/article` - 15 nodes).
 * Standard blog/news content with photoswipe/featured images and taxonomy tags.
 */
export interface Article {
  id: string;
  nid: number;
  title: string;
  slug: string;
  bodyHtml: string;
  featuredImageUrl?: string;
  photoswipeImageUrl?: string;
  tags: string[];
  created: string;
  formattedDate: string;
}

/**
 * Interface representing a Portfolio node (`node/portfolio` - 7 nodes).
 * Showcases past projects with rich descriptions, external links, and screenshots.
 */
export interface PortfolioItem {
  id: string;
  nid: number;
  title: string;
  slug: string;
  descriptionHtml: string;
  imageUrl?: string;
  imageAlt?: string;
  link?: {
    uri: string;
    title?: string;
  };
  created: string;
}

/**
 * Interface representing a Video Tag node (`node/video_tag` - 2 nodes).
 * Encapsulates video files uploaded directly to Drupal with descriptive body markup.
 */
export interface VideoTag {
  id: string;
  nid: number;
  title: string;
  slug: string;
  bodyHtml: string;
  videoUrl?: string;
  created: string;
}

// -----------------------------------------------------------------------------
// NORMALIZERS
// -----------------------------------------------------------------------------

/**
 * Normalizes a raw Drupal Basic Page node into a clean BasicPage object.
 */
export function normalizeBasicPage(item: any): BasicPage {
  const attrs = item.attributes || {};
  const pathAlias = attrs.path?.alias || `/${item.id}`;
  const slug = pathAlias.replace(/^\//, '');

  return {
    id: item.id,
    nid: attrs.drupal_internal__nid || 0,
    title: attrs.title || 'Untitled',
    slug,
    bodyHtml: rewriteHtmlImages(attrs.body?.processed || ''),
    created: attrs.created || '',
  };
}

/**
 * Normalizes a raw Drupal Animation node into a clean AnimationItem object.
 */
export function normalizeAnimation(item: any, included: any[] = []): AnimationItem {
  const attrs = item.attributes || {};
  const rels = item.relationships || {};

  // Extract thumbnail image URL and alt text
  const thumbRel = rels.field_thumbnail?.data;
  const thumbnailUrl = resolveFileUrl(thumbRel, included);
  const thumbnailAlt = thumbRel?.meta?.alt || attrs.title || '';

  // Extract taxonomy tag
  const taxRel = rels.field_tax?.data;
  const category = resolveTaxonomyTerm(taxRel, included);

  // Format publication date
  const rawDate = attrs.created || new Date().toISOString();
  const formattedDate = new Date(rawDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Extract clean URL slug:
  // 1. If Drupal Pathauto or custom URL alias exists, strip leading slash and any 'animations/' prefix.
  // 2. If no alias was created in Drupal, generate a human-readable slug from node title (e.g., 'fruit-girl-multi-color').
  // 3. Fall back to the entity UUID if neither is present.
  const rawAlias = attrs.path?.alias;
  let slug = '';
  if (rawAlias) {
    slug = rawAlias.replace(/^\//, '').replace(/^animations\//, '');
  } else if (attrs.title) {
    slug = attrs.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  } else {
    slug = item.id;
  }

  return {
    id: item.id,
    nid: attrs.drupal_internal__nid || 0,
    title: attrs.title || 'Untitled',
    slug,
    bodyHtml: rewriteHtmlImages(attrs.body?.processed || ''),
    theme: attrs.field_daisyui_theme || undefined,
    thumbnailUrl,
    thumbnailAlt,
    category,
    created: rawDate,
    formattedDate,
  };
}

/**
 * Normalizes a raw Drupal Article node into a clean Article object.
 */
export function normalizeArticle(item: any, included: any[] = []): Article {
  const attrs = item.attributes || {};
  const rels = item.relationships || {};

  // Resolve featured image & photoswipe image from direct file--file relationships
  const featuredImageUrl = resolveFileUrl(rels.field_image?.data, included);
  const photoswipeImageUrl = resolveFileUrl(rels.field_my_photoswipe?.data, included);

  // Resolve taxonomy tags
  const tags: string[] = [];
  if (Array.isArray(rels.field_tags?.data)) {
    for (const tagData of rels.field_tags.data) {
      const term = resolveTaxonomyTerm(tagData, included);
      if (term) tags.push(term.name);
    }
  }

  // Format publication date
  const rawDate = attrs.created || new Date().toISOString();
  const formattedDate = new Date(rawDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Extract clean URL slug
  const pathAlias = attrs.path?.alias || `/blog/${item.id}`;
  const slug = pathAlias.replace(/^\//, '').replace(/^blog\//, '');

  return {
    id: item.id,
    nid: attrs.drupal_internal__nid || 0,
    title: attrs.title || 'Untitled',
    slug,
    bodyHtml: rewriteHtmlImages(attrs.body?.processed || ''),
    featuredImageUrl,
    photoswipeImageUrl,
    tags,
    created: rawDate,
    formattedDate,
  };
}

/**
 * Normalizes a raw Drupal Portfolio node into a clean PortfolioItem object.
 */
export function normalizePortfolio(item: any, included: any[] = []): PortfolioItem {
  const attrs = item.attributes || {};
  const rels = item.relationships || {};

  // Resolve project screenshot / image
  const imgRel = rels.field_image?.data;
  const imageUrl = resolveFileUrl(imgRel, included);
  const imageAlt = imgRel?.meta?.alt || attrs.title || '';

  // Extract project link
  const fieldLink = attrs.field_link;
  const link = fieldLink?.uri
    ? {
        uri: fieldLink.resolvable_uri || fieldLink.uri,
        title: fieldLink.title || 'Visit Project',
      }
    : undefined;

  // Extract clean URL slug
  const pathAlias = attrs.path?.alias || `/portfolio/${item.id}`;
  const slug = pathAlias.replace(/^\//, '').replace(/^portfolio\//, '');

  return {
    id: item.id,
    nid: attrs.drupal_internal__nid || 0,
    title: attrs.title || 'Untitled',
    slug,
    descriptionHtml: rewriteHtmlImages(attrs.field_description?.processed || ''),
    imageUrl,
    imageAlt,
    link,
    created: attrs.created || '',
  };
}

/**
 * Normalizes a raw Drupal Video Tag node into a clean VideoTag object.
 */
export function normalizeVideoTag(item: any, included: any[] = []): VideoTag {
  const attrs = item.attributes || {};
  const rels = item.relationships || {};

  // Resolve video file entity
  const videoUrl = resolveFileUrl(rels.field_video_file?.data, included);

  // Extract clean URL slug
  const pathAlias = attrs.path?.alias || `/video/${item.id}`;
  const slug = pathAlias.replace(/^\//, '').replace(/^video\//, '');

  return {
    id: item.id,
    nid: attrs.drupal_internal__nid || 0,
    title: attrs.title || 'Untitled',
    slug,
    bodyHtml: rewriteHtmlImages(attrs.body?.processed || ''),
    videoUrl,
    created: attrs.created || '',
  };
}

// =============================================================================
// 4. EXPORTED DATA FETCHING FUNCTIONS (CALLED BY ASTRO PAGES)
// =============================================================================

/**
 * Fetches all published Basic Pages (`node/page` - 42 total).
 * Ideal for catch-all dynamic route `src/pages/[...slug].astro`.
 */
export async function getBasicPages(): Promise<BasicPage[]> {
  const endpoint = `${DRUPAL_BASE_URL}/jsonapi/node/page?filter[status]=1&page[limit]=50`;
  const json = await fetchJsonApi(endpoint);

  if (!json || !Array.isArray(json.data)) {
    return [];
  }

  return json.data.map((item: any) => normalizeBasicPage(item));
}

/**
 * Fetches all published Animation nodes (`node/animation` - 27 total).
 * Includes the thumbnail file entity and taxonomy tag in a single query.
 */
export async function getAnimations(): Promise<AnimationItem[]> {
  const endpoint = `${DRUPAL_BASE_URL}/jsonapi/node/animation?filter[status]=1&sort=-created&include=field_thumbnail,field_tax&page[limit]=50`;
  const json = await fetchJsonApi(endpoint);

  if (!json || !Array.isArray(json.data)) {
    return [];
  }

  const included = json.included || [];
  return json.data.map((item: any) => normalizeAnimation(item, included));
}

/**
 * Fetches all published Articles (`node/article` - 15 total).
 * Used in blog index and `getStaticPaths()` for generating blog detail pages.
 */
export async function getArticles(): Promise<Article[]> {
  const endpoint = `${DRUPAL_BASE_URL}/jsonapi/node/article?filter[status]=1&sort=-created&include=field_image,field_my_photoswipe,field_tags&page[limit]=50`;
  const json = await fetchJsonApi(endpoint);

  if (!json || !Array.isArray(json.data)) {
    return [];
  }

  const included = json.included || [];
  return json.data.map((item: any) => normalizeArticle(item, included));
}

/**
 * Fetches all published Portfolio items (`node/portfolio` - 7 total).
 * Includes project screenshot image entities.
 */
export async function getPortfolios(): Promise<PortfolioItem[]> {
  const endpoint = `${DRUPAL_BASE_URL}/jsonapi/node/portfolio?filter[status]=1&sort=-created&include=field_image&page[limit]=50`;
  const json = await fetchJsonApi(endpoint);

  if (!json || !Array.isArray(json.data)) {
    return [];
  }

  const included = json.included || [];
  return json.data.map((item: any) => normalizePortfolio(item, included));
}

/**
 * Fetches all published Video Tag nodes (`node/video_tag` - 2 total).
 * Includes uploaded video files.
 */
export async function getVideoTags(): Promise<VideoTag[]> {
  const endpoint = `${DRUPAL_BASE_URL}/jsonapi/node/video_tag?filter[status]=1&include=field_video_file&page[limit]=50`;
  const json = await fetchJsonApi(endpoint);

  if (!json || !Array.isArray(json.data)) {
    return [];
  }

  const included = json.included || [];
  return json.data.map((item: any) => normalizeVideoTag(item, included));
}

// =============================================================================
// 5. NAVIGATION & MENU FETCHING (DRUPAL CORE LINKSET API - RFC 9264)
// =============================================================================

/**
 * Interface representing a normalized menu item from Drupal Core's Decoupled Menus Linkset API.
 */
export interface MenuItem {
  /** Unique menu link identifier or URL path */
  id: string;
  /** Human-readable menu title (e.g. 'Services', 'Portfolio') */
  title: string;
  /** Fully resolved relative URL or route path (e.g. '/services', '/animations') */
  url: string;
  /** Hierarchy level path for nested sub-menus (e.g. ['0'], ['0', '1']) */
  hierarchy?: string[];
}

/**
 * Fetches the site navigation dynamically using Drupal Core's native Decoupled Menus Linkset API (RFC 9264).
 *
 * Endpoint: `${DRUPAL_BASE_URL}/system/menu/{menu_name}/linkset`
 *
 * Architectural Advantages:
 * - 100% native Drupal Core (requires zero contrib modules).
 * - Pre-resolved path aliases (e.g. '/services', '/portfolio') with zero ID lookups.
 * - Out-of-the-box public anonymous access (no 'administer menu' permission block).
 * - Items are delivered pre-sorted by Drupal's configured integer weight.
 *
 * @param menuName - Drupal menu machine name (defaults to 'main')
 * @returns Promise resolving to an array of MenuItem objects
 */
export async function getMainMenu(menuName: string = 'main'): Promise<MenuItem[]> {
  const url = `${DRUPAL_BASE_URL}/system/menu/${menuName}/linkset`;

  try {
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/linkset+json, application/json',
        'User-Agent': 'Astro-Decoupled-Frontend/1.0',
      },
    });

    if (!response.ok) {
      console.warn(`[Drupal Menu Warning] ${response.status} ${response.statusText} for ${url}`);
      return [];
    }

    const data = await response.json();
    const items = data.linkset?.[0]?.item;

    if (!Array.isArray(items)) {
      return [];
    }

    return items.map((item: any, index: number) => ({
      id: item.href || String(index),
      title: item.title || '',
      url: item.href || '#',
      hierarchy: Array.isArray(item.hierarchy) ? item.hierarchy : undefined,
    }));
  } catch (error) {
    console.error(`[Drupal Menu Error] Failed to fetch menu from ${url}:`, error);
    return [];
  }
}

// =============================================================================
// 6. CANVAS PAGES (SERVICES PAGE)
// =============================================================================

/**
 * Interface representing a hero section within a Canvas Page.
 * Corresponds to Drupal SDC `daisyui_sdc:daisy-hero-with-figure-slots`.
 */
export interface ServiceHeroSection {
  type: 'hero';
  heading: string;
  textHtml: string;
  mediaPosition: 'left' | 'right';
  backgroundColor: 'primary' | 'base-100' | 'base-200' | 'base-300' | 'neutral' | 'transparent';
  dataTheme?: string;
  media?: {
    src: string;
    alt?: string;
    width?: number;
    height?: number;
  };
  layoutRatio?: '1:1' | '1:2' | '2:1';
  mediaRadius?: 'none' | 'small' | 'medium' | 'large' | 'full';
  mediaAspectRatio?: 'auto' | '1:1' | '4:3' | '3:2' | '16:9';
  minHeight?: 'screen' | 'large' | 'medium' | 'small' | 'auto';
}

/**
 * Interface representing a divider section within a Canvas Page.
 * Corresponds to Drupal SDC `daisyui_sdc:daisy-divider`.
 */
export interface ServiceDividerSection {
  type: 'divider';
  color?: 'default' | 'neutral' | 'primary' | 'secondary' | 'accent' | 'info' | 'success' | 'warning' | 'error';
  direction?: 'vertical' | 'horizontal' | 'responsive-md' | 'responsive-lg';
}

/**
 * Union type representing any section on the Services page.
 */
export type ServiceSection = ServiceHeroSection | ServiceDividerSection;

/**
 * Hardcoded fallback dataset for the Services page.
 * Extracted directly from Drupal `canvas_page: 2` (UUID: `9f58902f-524d-43a4-a648-72da44cb2203`).
 * Guarantees that Astro static site builds succeed reliably even when the local Drupal DDEV backend is offline.
 */
export const FALLBACK_SERVICES_SECTIONS: ServiceSection[] = [
  {
    type: 'hero',
    heading: 'Website Design',
    textHtml: '<p>Planning the visual appearance, layout, user experience (the "blueprint").</p>',
    mediaPosition: 'left',
    backgroundColor: 'primary',
    media: {
      src: `${DRUPAL_BASE_URL}/sites/default/files/2026-10/robot_1.jpg`,
      alt: 'robot',
      width: 1200,
      height: 800,
    },
    layoutRatio: '1:1',
    mediaRadius: 'medium',
    mediaAspectRatio: 'auto',
    minHeight: 'medium',
  },
  {
    type: 'divider',
    color: 'default',
    direction: 'vertical',
  },
  {
    type: 'hero',
    heading: 'Website Development',
    textHtml: '<p>Implementation of a design, using Drupal CMS</p>',
    mediaPosition: 'right',
    backgroundColor: 'base-200',
    dataTheme: 'dark',
    media: {
      src: `${DRUPAL_BASE_URL}/sites/default/files/2026-11/robot-cereal.webp`,
      alt: 'robot cereal',
      width: 1200,
      height: 800,
    },
    layoutRatio: '1:1',
    mediaRadius: 'medium',
    mediaAspectRatio: 'auto',
    minHeight: 'medium',
  },
  {
    type: 'hero',
    heading: 'Website upgrades',
    textHtml: '<p>Upgrades of older versions of Drupal (or other platforms) to modern Drupal</p>',
    mediaPosition: 'left',
    backgroundColor: 'base-200',
    dataTheme: 'dark',
    media: {
      src: `${DRUPAL_BASE_URL}/sites/default/files/2026-10/robot_1.jpg`,
      alt: 'robot',
      width: 1200,
      height: 800,
    },
    layoutRatio: '1:1',
    mediaRadius: 'medium',
    mediaAspectRatio: 'auto',
    minHeight: 'medium',
  },
  {
    type: 'hero',
    heading: 'Drupal hosting / support',
    textHtml: '<p>Server management and code updates.</p>',
    mediaPosition: 'right',
    backgroundColor: 'base-200',
    dataTheme: 'dark',
    media: {
      src: `${DRUPAL_BASE_URL}/sites/default/files/2026-10/robot_1.jpg`,
      alt: 'robot',
      width: 1200,
      height: 800,
    },
    layoutRatio: '1:1',
    mediaRadius: 'medium',
    mediaAspectRatio: 'auto',
    minHeight: 'medium',
  },
  {
    type: 'hero',
    heading: 'Page loading speed',
    textHtml: '<p>Implementation of Cloudflare.com caching for super-fast page loading.</p>',
    mediaPosition: 'left',
    backgroundColor: 'base-200',
    dataTheme: 'dark',
    media: {
      src: `${DRUPAL_BASE_URL}/sites/default/files/2026-10/robot_1.jpg`,
      alt: 'robot',
      width: 1200,
      height: 800,
    },
    layoutRatio: '1:1',
    mediaRadius: 'medium',
    mediaAspectRatio: 'auto',
    minHeight: 'medium',
  },
  {
    type: 'hero',
    heading: 'Animation',
    textHtml: '<p>Add movement, personality and interactive details to your website from smooth subtle transitions to engaging visual effects.</p>',
    mediaPosition: 'right',
    backgroundColor: 'base-200',
    dataTheme: 'dark',
    media: {
      src: `${DRUPAL_BASE_URL}/sites/default/files/2026-10/robot_1.jpg`,
      alt: 'robot',
      width: 1200,
      height: 800,
    },
    layoutRatio: '1:1',
    mediaRadius: 'medium',
    mediaAspectRatio: 'auto',
    minHeight: 'medium',
  },
];

/**
 * Fetches the Services Canvas page from Drupal Core JSON:API.
 *
 * Endpoint: `${DRUPAL_BASE_URL}/jsonapi/canvas_page/canvas_page/9f58902f-524d-43a4-a648-72da44cb2203`
 *
 * In Drupal, the Canvas page stores a hierarchical component tree representing:
 * 1. Root hero (`daisyui_sdc:daisy-hero-with-figure-slots`) and divider (`daisyui_sdc:daisy-divider`) elements.
 * 2. Child slot components (`juc_sdc:group`) containing `juc_sdc:heading` and `juc_sdc:text`.
 *
 * This normalizer parses the component hierarchy and resolves image paths into fully qualified URLs.
 * If the fetch fails or the response is empty, it returns FALLBACK_SERVICES_SECTIONS.
 *
 * @returns Promise resolving to an array of ServiceSection objects
 */
export async function getServicesSections(): Promise<ServiceSection[]> {
  const canvasUuid = '9f58902f-524d-43a4-a648-72da44cb2203';
  const endpoint = `/jsonapi/canvas_page/canvas_page/${canvasUuid}`;
  const json = await fetchJsonApi(endpoint);

  if (!json?.data?.attributes?.components || !Array.isArray(json.data.attributes.components)) {
    console.warn(`[Drupal Services Warning] Canvas components not found in API response, using fallback dataset.`);
    return FALLBACK_SERVICES_SECTIONS;
  }

  const comps: any[] = json.data.attributes.components;
  const roots = comps.filter((c: any) => !c.parent_uuid);

  if (roots.length === 0) {
    return FALLBACK_SERVICES_SECTIONS;
  }

  const sections: ServiceSection[] = [];

  for (const r of roots) {
    const cid: string = r.component_id || '';
    const ir = r.inputs_resolved || {};

    if (cid.includes('hero')) {
      // Resolve media image URL and dimensions
      const rawMedia = ir.media;
      let parsedMedia: ServiceHeroSection['media'] | undefined = undefined;

      if (rawMedia && typeof rawMedia === 'object' && rawMedia.src) {
        // Strip parameterized image style query string from Drupal (e.g. ?alternateWidths=...)
        const cleanSrc = rawMedia.src.split('?')[0];
        parsedMedia = {
          src: resolveDrupalUrl(cleanSrc) || rawMedia.src,
          alt: rawMedia.alt || '',
          width: rawMedia.width || 1200,
          height: rawMedia.height || 800,
        };
      }

      // Traverse child components to extract heading and body text
      let headingText = '';
      let textHtml = '';
      const children = comps.filter((c: any) => c.parent_uuid === r.uuid);

      for (const ch of children) {
        const subchildren = comps.filter((c: any) => c.parent_uuid === ch.uuid);
        for (const sch of subchildren) {
          const schId: string = sch.component_id || '';
          const schIr = sch.inputs_resolved || {};

          if (schId.includes('heading')) {
            headingText = schIr.heading_text || '';
          } else if (schId.includes('text')) {
            const tVal = schIr.text;
            if (typeof tVal === 'object' && tVal !== null) {
              textHtml = tVal.value || '';
            } else if (typeof tVal === 'string') {
              textHtml = tVal;
            }
          }
        }
      }

      sections.push({
        type: 'hero',
        heading: headingText,
        textHtml,
        mediaPosition: ir.media_position === 'right' ? 'right' : 'left',
        backgroundColor: ir.background_color || 'base-200',
        dataTheme: ir.data_theme || undefined,
        media: parsedMedia,
        layoutRatio: ir.layout_ratio || '1:1',
        mediaRadius: ir.media_radius || 'medium',
        mediaAspectRatio: ir.media_aspect_ratio || 'auto',
        minHeight: ir.min_height || 'medium',
      });
    } else if (cid.includes('divider')) {
      sections.push({
        type: 'divider',
        color: ir.color || 'default',
        direction: ir.direction || 'vertical',
      });
    }
  }

  return sections.length > 0 ? sections : FALLBACK_SERVICES_SECTIONS;
}
