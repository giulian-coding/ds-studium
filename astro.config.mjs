// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { unified } from '@astrojs/markdown-remark';

export default defineConfig({
	site: 'https://studies.giulian.me',
	// Mathe: $...$ inline, $$...$$ als Block – gerendert mit KaTeX
	markdown: {
		processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
	},
	integrations: [
		starlight({
			title: 'Studium · Data Science',
			description: 'Lernstoff pro Semester – interaktiv, mit Beispielaufgaben.',
			defaultLocale: 'root',
			locales: { root: { label: 'Deutsch', lang: 'de-CH' } },
			customCss: ['katex/dist/katex.min.css', 'mafs/core.css', 'mafs/font.css', './src/styles/custom.css'],
			sidebar: [
				{
					label: 'Semester 1',
					items: [
						{
							label: 'Analysis 1',
							items: [
								{ autogenerate: { directory: 'semester-1/analysis-1' } },
								{
									label: '🎯 Semesterendprüfungen',
									collapsed: false,
									items: [{ autogenerate: { directory: 'semester-1/analysis-1-pruefung' } }],
								},
								// Cheat Sheet ist in der autogenerierten Liste versteckt und steht hier bewusst ganz am Schluss
								{ label: '📄 Cheat Sheet (PDF)', slug: 'semester-1/analysis-1/cheat-sheet' },
							],
						},
						{
							label: 'Lineare Algebra 1',
							items: [{ autogenerate: { directory: 'semester-1/lineare-algebra-1' } }],
						},
						{
							label: 'Explorative Datenanalyse',
							items: [
								{ autogenerate: { directory: 'semester-1/expd' } },
								{
									label: '💻 R-Praktikum',
									collapsed: false,
									items: [{ autogenerate: { directory: 'semester-1/expd-r' } }],
								},
								{ label: '📄 Cheat Sheet (PDF)', slug: 'semester-1/expd/cheat-sheet' },
							],
						},
						{
							label: 'Datenbanken',
							items: [
								{ autogenerate: { directory: 'semester-1/datenbanken' } },
								{ label: '📄 Cheat Sheet (PDF)', slug: 'semester-1/datenbanken/cheat-sheet' },
							],
						},
						{
							label: 'Programmieren 1',
							items: [
								{ autogenerate: { directory: 'semester-1/programmieren-1' } },
								{
									label: '🎯 Prüfungsvorbereitung',
									collapsed: false,
									items: [{ autogenerate: { directory: 'semester-1/programmieren-1-pruefung' } }],
								},
								{ label: '📄 Cheat Sheet (PDF)', slug: 'semester-1/programmieren-1/cheat-sheet' },
							],
						},
					],
				},
			],
		}),
		react(),
	],
});
