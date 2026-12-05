// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { rememberLocale } from './src/remember-locale.mjs';

export default defineConfig({
	devToolbar: { enabled: false },
	integrations: [
		starlight({
			title: 'Agent plugins',
			// English at the root, Dutch under /nl/.
			defaultLocale: 'root',
			locales: {
				root: { label: 'English', lang: 'en' },
				nl: { label: 'Nederlands', lang: 'nl' },
			},
			sidebar: [
				{ label: 'Home', link: '/' },
				{ label: 'Getting started', translations: { nl: 'Aan de slag' }, link: '/getting-started/' },
				{
					label: 'Reference',
					translations: { nl: 'Naslag' },
					items: [
						{ label: 'Skills', link: '/reference/skills/' },
						{ label: 'Agents', link: '/reference/agents/' },
					],
				},
			],
			customCss: ['./src/styles/theme.css'],
			components: {
				Header: './src/components/Header.astro',
				SiteTitle: './src/components/SiteTitle.astro',
				LanguageSelect: './src/components/LanguageSelect.astro',
				Hero: './src/components/Hero.astro',
				Footer: './src/components/Footer.astro',
			},
			expressiveCode: {
				themes: ['github-dark-high-contrast', 'github-light-high-contrast'],
				// Long commands wrap on phones instead of being cut off; copy still gives one line.
				defaultProps: { wrap: true },
				styleOverrides: {
					borderRadius: '0.625rem',
					borderColor: 'var(--sl-color-hairline-light)',
					codeFontFamily: 'var(--__sl-font-mono)',
				},
			},
			head: [
				{ tag: 'script', content: rememberLocale },
				{ tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: true } },
				{
					tag: 'link',
					attrs: {
						rel: 'stylesheet',
						href: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,650&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap',
					},
				},
			],
		}),
	],
});
