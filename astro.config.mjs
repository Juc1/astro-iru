// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
// astro-icon integration: enables server-side SVG icon rendering from iconify datasets
import icon from 'astro-icon';
import { defineConfig, fontProviders } from 'astro/config';
// Tailwind CSS v4 Vite plugin for compiling Tailwind & DaisyUI styles
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
	// Production site URL after domain cutover (used for canonical links, sitemap-index.xml, and rss.xml).
	site: 'https://irulan.media',
	// Allow Astro's <Image /> component to optimize remote images served from:
	// - Local DDEV Drupal host (development)
	// - Live Cloudways Drupal CMS host (`https://cms.irulan.media`)
	// - Production frontend domain (`https://irulan.media`)
	// - Cloudflare R2 public bucket domain (media assets served via Drupal s3fs)
	image: {
		domains: [
			'irulan.ddev.site',
			'cms.irulan.media',
			'irulan.media',
			'pub-77f9ec105dd5452b869b5d4032580132.r2.dev',
		],
	},
	// Integrations configured for MDX, Sitemap, and Phosphor/Iconify SVG icons
	integrations: [
		mdx(),
		sitemap(),
		icon({
			// Include icon configuration options if needed (defaults to standard auto-discovery)
		}),
	],
	// Vite configuration to process Tailwind CSS v4 and DaisyUI v5
	vite: {
		plugins: [
			tailwindcss(),
		],
	},
	fonts: [
		{
			provider: fontProviders.local(),
			name: 'Atkinson',
			cssVariable: '--font-atkinson',
			fallbacks: ['sans-serif'],
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/atkinson-regular.woff'],
						weight: 400,
						style: 'normal',
						display: 'swap',
					},
					{
						src: ['./src/assets/fonts/atkinson-bold.woff'],
						weight: 700,
						style: 'normal',
						display: 'swap',
					},
				],
			},
		},
	],
});
