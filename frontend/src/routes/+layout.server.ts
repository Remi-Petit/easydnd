import { loadRules, translate } from '../../../tools/load.ts';
import { navItems } from '#lib/nav.ts';
import { isUiLocale, ui } from '#lib/ui-strings.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ cookies, url }) => {
	const { locales, defaultLocale, rulesets } = loadRules();

	// Langues proposées = langues déclarées dans data/locales.yml et traduites côté interface.
	const supported = locales.filter((locale) => isUiLocale(locale.code));
	const requested = cookies.get('lang') ?? '';
	const locale = supported.some((item) => item.code === requested)
		? requested
		: supported.some((item) => item.code === defaultLocale)
			? defaultLocale
			: 'fr';

	// Version courante = celle de l'URL (/characters/5.5/…), sinon la plus récente.
	const ordered = [...rulesets].sort((a, b) => b.year - a.year);
	const fromUrl = /^\/characters\/([^/]+)/.exec(url.pathname)?.[1];
	const current = ordered.find((ruleset) => ruleset.id === fromUrl) ?? ordered[0];

	return {
		locale,
		locales: supported.map((item) => ({ code: item.code, label: item.label })),
		rulesets: ordered.map((ruleset) => ({
			id: ruleset.id,
			year: ruleset.year,
			label: translate(ruleset.label, locale, defaultLocale)
		})),
		ruleset: current?.id ?? '',
		nav: navItems.map((item) => ({
			href: item.href,
			icon: item.icon,
			label: translate(item.label, locale, defaultLocale),
			description: item.description ? translate(item.description, locale, defaultLocale) : ''
		})),
		strings: ui(locale)
	};
};
