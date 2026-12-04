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
	site: 'https://example.com',
	// Allow Astro's <Image /> component to optimize remote images served from the local Drupal DDEV host.
	image: {
		domains: ['irulan.ddev.site'],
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
