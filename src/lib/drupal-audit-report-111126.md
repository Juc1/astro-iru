# Drupal Site Audit Report

<!--
  Generated automatically by audit-drupal.php
  Generated at: 2026-11-11 16:16:12 UTC
  Target Environment: Drupal 11.4.12 / PHP 8.3.30 / mysql 11.8.6-MariaDB-ubu2404-log
-->

This report was generated directly from Drupal's API to provide an accurate baseline for headless architecture planning and migration.

---

## 1. Environment & Site Overview

| Attribute | Detected Value | Notes |
| :--- | :--- | :--- |
| **Drupal Core Version** | `11.4.12` | Core JSON:API supported |
| **PHP Version** | `8.3.30` | Host runtime |
| **Database** | `mysql` (v11.8.6-MariaDB-ubu2404-log) | Storage engine |
| **Active Default Theme** | `irulan` | Source of SDC components |
| **Active Admin Theme** | `gin` | Editorial backend interface |
| **Total Node Entities** | **93 nodes** | Across all content types |

---

## 2. Content Types Inventory

| Content Type | Machine Name | Node Count | Type Category | Configurable Fields |
| :--- | :--- | :--- | :--- | :--- |
| **Animation** | `animation` | 27 | 📄 Standard Fields | Body (`body`: *text_with_summary*)<br/>DaisyUI theme (`field_daisyui_theme`: *list_string*)<br/>Tax (`field_tax`: *entity_reference*)<br/>Thumbnail (`field_thumbnail`: *image*) |
| **Article** | `article` | 15 | 📄 Standard Fields | Body (`body`: *text_with_summary*)<br/>Comments (`comment`: *comment*)<br/>Image (`field_image`: *image*)<br/>My photoswipe (`field_my_photoswipe`: *image*)<br/>Tags (`field_tags`: *entity_reference*) |
| **Basic page** | `page` | 42 | 📄 Standard Fields | Body (`body`: *text_with_summary*) |
| **Portfolio** | `portfolio` | 7 | 📄 Standard Fields | Description (`field_description`: *text_long*)<br/>Image (`field_image`: *image*)<br/>Link (`field_link`: *link*) |
| **Video tag** | `video_tag` | 2 | 📄 Standard Fields | Body (`body`: *text_with_summary*)<br/>Video file (`field_video_file`: *file*) |

---

## 3. Canvas Pages & Visual Builders
> [!NOTE]
> **Canvas architecture detected on this site.** Review the details below to plan corresponding Astro component templates.

### Active Canvas Modules:
- Module: `canvas` (Installed and active)

### Canvas Content Types:

_No serialized block identifiers were parsed from recent Canvas nodes. Check if Canvas data is stored in dedicated fields or custom tables._

---

## 4. Single Directory Components (SDC)
### Provider: `irudaisy` (25 components)

| Component Name | Component ID | Template | Dependencies / Overrides |
| :--- | :--- | :--- | :--- |
| **Background Gradient Changer** | `irudaisy:background-gradient-changer` | `background-gradient-changer.twig` | None |
| **hamburger** | `irudaisy:hamburger` | `hamburger.twig` | None |
| **SVG with Colour** | `irudaisy:svg-with-colour` | `svg-with-colour.twig` | None |
| **my button component** | `irudaisy:toggle-switch` | `toggle-switch.twig` | None |
| **Theme Controller** | `irudaisy:theme_controller` | `theme_controller.twig` | None |
| **Bus Text** | `irudaisy:bus_text` | `bus_text.twig` | None |
| **nyc** | `irudaisy:nyc` | `nyc.twig` | irulan/gsap-motionpath, irulan/gsap-drawsvg |
| **Gsap Text Carousel** | `irudaisy:gsap_text_carousel` | `gsap_text_carousel.twig` | None |
| **Text with moving gradient** | `irudaisy:text_with_moving_gradient` | `text_with_moving_gradient.twig` | None |
| **CSS Gradient** | `irudaisy:css-gradient` | `css-gradient.twig` | None |
| **Bouncing Box** | `irudaisy:bouncing_box` | `bouncing_box.twig` | None |
| **balloons** | `irudaisy:balloons` | `balloons.twig` | None |
| **qatar** | `irudaisy:qatar` | `qatar.twig` | None |
| **fruit-girl-multi-color** | `irudaisy:fruit-girl-multi-color` | `fruit-girl-multi-color.twig` | irudaisy/gsap-text |
| **Gradient Text Mask** | `irudaisy:gradient_text_mask` | `gradient_text_mask.twig` | None |
| **summer** | `irudaisy:summer` | `summer.twig` | None |
| **Fruit machine text** | `irudaisy:fruit_machine_text` | `fruit_machine_text.twig` | None |
| **SVG Fill** | `irudaisy:bobsburgers` | `bobsburgers.twig` | None |
| **vercel** | `irudaisy:vercel` | `vercel.twig` | None |
| **Morphing Gradient Text** | `irudaisy:morph_gradient_text` | `morph_gradient_text.twig` | None |
| **Text carousel** | `irudaisy:text-carousel` | `text-carousel.twig` | None |
| **fruitgirl-toggle** | `irudaisy:fruitgirl-toggle` | `fruitgirl-toggle.twig` | irudaisy/gsap-text |
| **Moving CSS Gradient** | `irudaisy:moving-css-gradient` | `moving-css-gradient.twig` | None |
| **Gsap Text Carousel 2** | `irudaisy:gsap_text_carousel_2` | `gsap_text_carousel_2.twig` | None |
| **Statcounter** | `irudaisy:statcounter` | `statcounter.twig` | None |

### Provider: `irulan` (68 components)

| Component Name | Component ID | Template | Dependencies / Overrides |
| :--- | :--- | :--- | :--- |
| **Group** | `irulan:group` | `group.twig` | None |
| **Accordion container** | `irulan:accordion-container` | `accordion-container.twig` | None |
| **Icon** | `irulan:icon` | `icon.twig` | None |
| **Logo card** | `irulan:card-logo` | `card-logo.twig` | None |
| **SVG Fill** | `irulan:svg-fill` | `svg-fill.twig` | None |
| **Background Gradient Changer** | `irulan:background-gradient-changer` | `background-gradient-changer.twig` | None |
| **Bullet List** | `irulan:bullet-list` | `bullet-list.twig` | None |
| **Bullet List Marker** | `irulan:bullet-list-marker` | `bullet-list-marker.twig` | None |
| **Tabs** | `irulan:tabs` | `tabs.twig` | None |
| **Testimonial card** | `irulan:card-testimonial` | `card-testimonial.twig` | None |
| **Raw HTML** | `irulan:raw-html` | `raw-html.twig` | None |
| **Button** | `irulan:button` | `button.twig` | None |
| **Hero blog** | `irulan:hero-blog` | `hero-blog.twig` | None |
| **Scrolling Video** | `irulan:scrolling-video` | `scrolling-video.twig` | None |
| **Hero side-by-side** | `irulan:hero-side-by-side` | `hero-side-by-side.twig` | None |
| **Tab Item** | `irulan:tab-item` | `tab-item.twig` | None |
| **Image** | `irulan:image` | `image.twig` | None |
| **Navbar** | `irulan:navbar` | `navbar.twig` | None |
| **Section** | `irulan:section` | `section.twig` | None |
| **Text card** | `irulan:card-text` | `card-text.twig` | None |
| **Decorative Text** | `irulan:decorative-text` | `decorative-text.twig` | None |
| **Scrolling Image** | `irulan:scrolling-image` | `scrolling-image.twig` | None |
| **Accordion** | `irulan:accordion` | `accordion.twig` | None |
| **Image card** | `irulan:card` | `card.twig` | None |
| **Bullet List SVG** | `irulan:bullet-list-svg` | `bullet-list-svg.twig` | None |
| **Text** | `irulan:text` | `text.twig` | None |
| **Card (with Slot)** | `irulan:card-slot` | `card-slot.twig` | None |
| **sausage** | `irulan:sausage` | `sausage.twig` | None |
| **Page Wrapper** | `irulan:page-wrapper` | `page-wrapper.twig` | None |
| **Credly badge card** | `irulan:card-credly-badge` | `card-credly-badge.twig` | None |
| **hamburger** | `irulan:hamburger` | `hamburger.twig` | None |
| **Blockquote** | `irulan:blockquote` | `blockquote.twig` | None |
| **SVG with Colour** | `irulan:svg-with-colour` | `svg-with-colour.twig` | None |
| **Video** | `irulan:video` | `video.twig` | None |
| **Pricing card** | `irulan:card-pricing` | `card-pricing.twig` | None |
| **Footer** | `irulan:footer` | `footer.twig` | None |
| **Badge** | `irulan:badge` | `badge.twig` | None |
| **Hero billboard** | `irulan:hero-billboard` | `hero-billboard.twig` | None |
| **my button component** | `irulan:toggle-switch` | `toggle-switch.twig` | None |
| **Heading** | `irulan:heading` | `heading.twig` | None |
| **Icon card** | `irulan:card-icon` | `card-icon.twig` | None |
| **Anchor** | `irulan:anchor` | `anchor.twig` | None |
| **Hero CTA** | `irulan:cta` | `cta.twig` | None |
| **Bus Text** | `irulan:bus_text` | `bus_text.twig` | None |
| **nyc** | `irulan:nyc` | `nyc.twig` | irulan/gsap-motionpath, irulan/gsap-drawsvg |
| **Gsap Text Carousel** | `irulan:gsap_text_carousel` | `gsap_text_carousel.twig` | None |
| **Text with moving gradient** | `irulan:text_with_moving_gradient` | `text_with_moving_gradient.twig` | None |
| **CSS Gradient** | `irulan:css-gradient` | `css-gradient.twig` | None |
| **Paper Aeroplanes Animation** | `irulan:planes` | `planes.twig` | core/drupal, core/once, irulan/gsap, irulan/gsap-motionpath |
| **Text with Moving Gradient** | `irulan:text-with-moving-gradient` | `text-with-moving-gradient.twig` | irulan/gsap, core/drupal |
| **Bouncing Box** | `irulan:bouncing_box` | `bouncing_box.twig` | None |
| **balloons** | `irulan:balloons` | `balloons.twig` | None |
| **flowers-bee** | `irulan:flowers-bee` | `flowers-bee.twig` | core/drupal, irulan/gsap, irulan/gsap-drawsvg, irulan/gsap-motionpath |
| **qatar** | `irulan:qatar` | `qatar.twig` | None |
| **Fruit Girl Multi Color** | `irulan:fruit-girl-multi-color` | `fruit-girl-multi-color.twig` | irulan/gsap-text |
| **Gradient Text Mask** | `irulan:gradient_text_mask` | `gradient_text_mask.twig` | None |
| **Summer** | `irulan:summer` | `summer.twig` | irulan/gsap, core/drupal |
| **Fruit machine text** | `irulan:fruit_machine_text` | `fruit_machine_text.twig` | None |
| **California** | `irulan:california` | `california.twig` | irulan/gsap, irulan/gsap-drawsvg, core/drupal |
| **bobsburgers** | `irulan:bobsburgers` | `bobsburgers.twig` | irulan/gsap |
| **Vercel** | `irulan:vercel` | `vercel.twig` | irulan/gsap |
| **Morphing Gradient Text** | `irulan:morph_gradient_text` | `morph_gradient_text.twig` | None |
| **Text carousel** | `irulan:text-carousel` | `text-carousel.twig` | None |
| **fruitgirl-toggle** | `irulan:fruitgirl-toggle` | `fruitgirl-toggle.twig` | irulan/gsap-text |
| **Moving CSS Gradient** | `irulan:moving-css-gradient` | `moving-css-gradient.twig` | None |
| **Gsap Text Carousel 2** | `irulan:gsap_text_carousel_2` | `gsap_text_carousel_2.twig` | irulan/gsap, core/drupal |
| **Fruit Girl Unified** | `irulan:fruit-girl-unified` | `fruit-girl-unified.twig` | irulan/gsap-text |
| **Statcounter** | `irulan:statcounter` | `statcounter.twig` | None |

### Provider: `olivero` (1 components)

| Component Name | Component ID | Template | Dependencies / Overrides |
| :--- | :--- | :--- | :--- |
| **Teaser** | `olivero:teaser` | `teaser.twig` | None |

### Provider: `ui_suite_daisyui` (51 components)

| Component Name | Component ID | Template | Dependencies / Overrides |
| :--- | :--- | :--- | :--- |
| **Grid 4 regions** | `ui_suite_daisyui:grid_4_regions` | `grid_4_regions.twig` | None |
| **Alert** | `ui_suite_daisyui:alert` | `alert.twig` | None |
| **Pagination** | `ui_suite_daisyui:pagination` | `pagination.twig` | None |
| **Stack** | `ui_suite_daisyui:stack` | `stack.twig` | None |
| **(Stat item)** | `ui_suite_daisyui:stat_item` | `stat_item.twig` | None |
| **Phone mockup** | `ui_suite_daisyui:phone_mockup` | `phone_mockup.twig` | None |
| **Loading** | `ui_suite_daisyui:loading` | `loading.twig` | None |
| **Toast** | `ui_suite_daisyui:toast` | `toast.twig` | None |
| **Prose** | `ui_suite_daisyui:prose` | `prose.twig` | None |
| **Menu** | `ui_suite_daisyui:menu` | `menu.twig` | None |
| **(List row)** | `ui_suite_daisyui:list_row` | `list_row.twig` | None |
| **(Tab)** | `ui_suite_daisyui:tab` | `tab.twig` | None |
| **(Table Cell)** | `ui_suite_daisyui:table_cell` | `table_cell.twig` | None |
| **Grid 1 region** | `ui_suite_daisyui:grid_1_region` | `grid_1_region.twig` | None |
| **Grid cols** | `ui_suite_daisyui:grid_cols` | `grid_cols.twig` | None |
| **Timeline** | `ui_suite_daisyui:timeline` | `timeline.twig` | None |
| **Stat** | `ui_suite_daisyui:stat` | `stat.twig` | None |
| **Tabs** | `ui_suite_daisyui:tabs` | `tabs.twig` | None |
| **Progress** | `ui_suite_daisyui:progress` | `progress.twig` | None |
| **Button** | `ui_suite_daisyui:button` | `button.twig` | None |
| **Grid 2 regions** | `ui_suite_daisyui:grid_2_regions` | `grid_2_regions.twig` | None |
| **Divider** | `ui_suite_daisyui:divider` | `divider.twig` | None |
| **Step** | `ui_suite_daisyui:step` | `step.twig` | None |
| **Footer** | `ui_suite_daisyui:footer` | `footer.twig` | None |
| **Link** | `ui_suite_daisyui:link` | `link.twig` | None |
| **Code mockup** | `ui_suite_daisyui:code_mockup` | `code_mockup.twig` | None |
| **Join** | `ui_suite_daisyui:join` | `join.twig` | None |
| **Badge** | `ui_suite_daisyui:badge` | `badge.twig` | None |
| **Breadcrumbs** | `ui_suite_daisyui:breadcrumbs` | `breadcrumbs.twig` | None |
| **Navbar** | `ui_suite_daisyui:navbar` | `navbar.twig` | None |
| **Hero** | `ui_suite_daisyui:hero` | `hero.twig` | None |
| **Steps** | `ui_suite_daisyui:steps` | `steps.twig` | None |
| **Browser mockup** | `ui_suite_daisyui:browser_mockup` | `browser_mockup.twig` | None |
| **Diff** | `ui_suite_daisyui:diff` | `diff.twig` | None |
| **Table** | `ui_suite_daisyui:table` | `table.twig` | None |
| **Carousel** | `ui_suite_daisyui:carousel` | `carousel.twig` | None |
| **Window mockup** | `ui_suite_daisyui:window_mockup` | `window_mockup.twig` | None |
| **Accordion** | `ui_suite_daisyui:accordion` | `accordion.twig` | None |
| **Card** | `ui_suite_daisyui:card` | `card.twig` | None |
| **Chat bubble** | `ui_suite_daisyui:chat` | `chat.twig` | None |
| **Modal** | `ui_suite_daisyui:modal` | `modal.twig` | None |
| **List** | `ui_suite_daisyui:list` | `list.twig` | None |
| **(Timeline item)** | `ui_suite_daisyui:timeline_item` | `timeline_item.twig` | None |
| **Drawer** | `ui_suite_daisyui:drawer` | `drawer.twig` | None |
| **Collapse** | `ui_suite_daisyui:collapse` | `collapse.twig` | None |
| **(Code)** | `ui_suite_daisyui:code` | `code.twig` | None |
| **Grid 3 regions** | `ui_suite_daisyui:grid_3_regions` | `grid_3_regions.twig` | None |
| **Avatar** | `ui_suite_daisyui:avatar` | `avatar.twig` | None |
| **Tooltip** | `ui_suite_daisyui:tooltip` | `tooltip.twig` | None |
| **(Avatar group)** | `ui_suite_daisyui:avatar_group` | `avatar_group.twig` | None |
| **(Table Row)** | `ui_suite_daisyui:table_row` | `table_row.twig` | None |

### Provider: `canvas` (1 components)

| Component Name | Component ID | Template | Dependencies / Overrides |
| :--- | :--- | :--- | :--- |
| **Image** | `canvas:image` | `image.twig` | None |

### Provider: `daisyui_sdc` (15 components)

| Component Name | Component ID | Template | Dependencies / Overrides |
| :--- | :--- | :--- | :--- |
| **Daisy Card (with Slots)** | `daisyui_sdc:daisy-card-with-slots` | `daisy-card-with-slots.twig` | None |
| **Theme Controller Toggle** | `daisyui_sdc:theme_controller_toggle` | `theme_controller_toggle.twig` | None |
| **Daisy Drawer** | `daisyui_sdc:daisy-drawer` | `daisy-drawer.twig` | core/drupal, core/once |
| **Daisy Hero (Centered / Banner)** | `daisyui_sdc:daisy-hero-centered` | `daisy-hero-centered.twig` | None |
| **Daisy Hero with Figure** | `daisyui_sdc:daisy-hero-with-figure` | `daisy-hero-with-figure.twig` | None |
| **Daisy Card Teaser** | `daisyui_sdc:daisy-card-teaser` | `daisy-card-teaser.twig` | None |
| **Daisy Divider** | `daisyui_sdc:daisy-divider` | `daisy-divider.twig` | None |
| **Daisy Hero with Figure (with Slots)** | `daisyui_sdc:daisy-hero-with-figure-slots` | `daisy-hero-with-figure-slots.twig` | None |
| **Theme Controller Circles** | `daisyui_sdc:theme_controller_circles` | `theme_controller_circles.twig` | core/drupal |
| **Daisy List** | `daisyui_sdc:daisy-list` | `daisy-list.twig` | None |
| **Daisy Pricing Card** | `daisyui_sdc:daisy-card-pricing` | `daisy-card-pricing.twig` | None |
| **Theme Controller** | `daisyui_sdc:theme_controller` | `theme_controller.twig` | None |
| **Daisy Testimonial Card** | `daisyui_sdc:daisy-card-testimonial` | `daisy-card-testimonial.twig` | None |
| **Daisy Button** | `daisyui_sdc:daisy-button` | `daisy-button.twig` | None |
| **Daisy Badge** | `daisyui_sdc:daisy-badge` | `daisy-badge.twig` | None |

### Provider: `juc_sdc` (7 components)

| Component Name | Component ID | Template | Dependencies / Overrides |
| :--- | :--- | :--- | :--- |
| **Group** | `juc_sdc:group` | `group.twig` | None |
| **Icon** | `juc_sdc:icon` | `icon.twig` | None |
| **Box** | `juc_sdc:box` | `box.twig` | None |
| **Icon Text** | `juc_sdc:icon-text` | `icon-text.twig` | None |
| **Section** | `juc_sdc:section` | `section.twig` | None |
| **Grid** | `juc_sdc:grid` | `grid.twig` | None |
| **WaveSurfer Audio Player** | `juc_sdc:wavesurfer` | `wavesurfer.twig` | None |

### Provider: `navigation` (4 components)

| Component Name | Component ID | Template | Dependencies / Overrides |
| :--- | :--- | :--- | :--- |
| **Title** | `navigation:title` | `title.twig` | None |
| **Toolbar button** | `navigation:toolbar-button` | `toolbar-button.twig` | None |
| **Badge** | `navigation:badge` | `badge.twig` | None |
| **Message** | `navigation:message` | `message.twig` | None |


---

## 5. Views & Public Listing Displays

| View Label | Machine Name | Display Title | Type | Path / Placement |
| :--- | :--- | :--- | :--- | :--- |
| **Animations** | `animations` | Animations (`block_2`) | block | `N/A (Block)` |
| **Content blocks** | `block_content` | Page (`page_1`) | page | `/admin/content/block` |
| **Blog** | `blog` | Block (`block_1`) | block | `N/A (Block)` |
| **Blog** | `blog` | Page (`page_1`) | page | `/blogx` |
| **Pages** | `canvas_pages` | Page (`page_1`) | page | `/admin/content/pages` |
| **Comments** | `comment` | Published comments (`page_published`) | page | `/admin/content/comment` |
| **Comments** | `comment` | Unapproved comments (`page_unapproved`) | page | `/admin/content/comment/approval` |
| **Recent comments** | `comments_recent` | Block (`block_1`) | block | `N/A (Block)` |
| **Content** | `content` | Page (`page_1`) | page | `/admin/content/node` |
| **Recent content** | `content_recent` | Block (`block_1`) | block | `N/A (Block)` |
| **Recent content** | `content_recent` | Animations (`block_2`) | block | `N/A (Block)` |
| **Files** | `files` | Files overview (`page_1`) | page | `/admin/content/files` |
| **Files** | `files` | File usage (`page_2`) | page | `/admin/content/files/usage/%` |
| **Frontpage** | `frontpage` | Page (`page_1`) | page | `/node` |
| **Media** | `media` | Media (`media_page_list`) | page | `/admin/content/media` |
| **Media library** | `media_library` | Page (`page`) | page | `/admin/content/media-grid` |
| **Media library** | `media_library` | Widget (`widget`) | page | `/admin/content/media-widget` |
| **Media library** | `media_library` | Widget (table) (`widget_table`) | page | `/admin/content/media-widget-table` |
| **Pager test** | `pager_test` | Block (`block_1`) | block | `N/A (Block)` |
| **Portfolio** | `portfolio` | Block (`block_1`) | block | `N/A (Block)` |
| **Taxonomy term** | `taxonomy_term` | Page (`page_1`) | page | `/taxonomy/term/%` |
| **People** | `user_admin_people` | Page (`page_1`) | page | `/admin/people/list` |
| **Watchdog** | `watchdog` | Page (`page`) | page | `/admin/reports/dblog` |
| **Who's new** | `who_s_new` | Who's new (`block_1`) | block | `N/A (Block)` |
| **Who's online block** | `who_s_online` | Who's online (`who_s_online_block`) | block | `N/A (Block)` |

---

## 6. Taxonomy & Menus

### A. Taxonomy Vocabularies
| Vocabulary | Machine Name | Terms Count |
| :--- | :--- | :--- |
| **Logo Colour** | `logo_colour` | 1 |
| **Tags** | `tags` | 2 |

### B. Menus
| Menu Name | Machine ID | Active Links |
| :--- | :--- | :--- |
| **User account menu** | `account` | 0 |
| **Content** | `content` | 0 |
| **Footer** | `footer` | 0 |
| **Main navigation** | `main` | 4 |
| **Navigation user links** | `navigation-user-links` | 0 |
| **Tools** | `tools` | 0 |

---

## 7. Media & Assets

### A. Media Bundles
| Media Type | Machine Name | Source Plugin | Total Items |
| :--- | :--- | :--- | :--- |
| **Image** | `image` | `image` | 3 |

### B. Active Image StylesDrupal Canvas Avatar (`canvas_avatar`), Drupal Canvas parametrized width (`canvas_parametrized_width`), Large (480×480) (`large`), Media Library thumbnail (220×220) (`media_library`), Medium (220×220) (`medium`), Thumbnail (100×100) (`thumbnail`)

---

## 8. Interactive Forms & Webforms
| Webform Title | Machine ID | Submissions Count |
| :--- | :--- | :--- |
| **Contact** | `contact` | 0 |

---

## 9. Decoupled Pipeline & API Module Readiness

| Module | Purpose | Status | Recommended Action |
| :--- | :--- | :--- | :--- |
| `jsonapi` | Core JSON:API web services | ✅ **Active** | Ready for API use |
| `jsonapi_extras` | Customizable resource types and field aliases | ⚠️ **Missing** | Install via `composer require drupal/jsonapi_extras` |
| `decoupled_router` | Pathauto alias resolution endpoint | ⚠️ **Missing** | Install via `composer require drupal/decoupled_router` |
| `subrequests` | Blueprint subrequests for bundled JSON payloads | ⚠️ **Missing** | Install via `composer require drupal/subrequests` |
| `build_hooks` | Webhook triggers for Cloudflare / Netlify builds | ⚠️ **Missing** | Install via `composer require drupal/build_hooks` |
| `eca` | Event-Condition-Action automation engine | ⚠️ **Missing** | Install via `composer require drupal/eca` |
| `metatag` | Structured SEO and OpenGraph metadata | ⚠️ **Missing** | Install via `composer require drupal/metatag` |
| `redirect` | Legacy 301 URL redirect management | ⚠️ **Missing** | Install via `composer require drupal/redirect` |
| `pathauto` | Automated URL alias pattern generator | ⚠️ **Missing** | Install via `composer require drupal/pathauto` |

<!-- End of automated audit report -->
