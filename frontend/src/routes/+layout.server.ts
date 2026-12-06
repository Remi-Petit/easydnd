import { loadLocales, translate } from '../../../tools/load.ts';
import { navItems } from '#lib/nav.ts';
import { isUiLocale, ui } from '#lib/ui-strings.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ cookies }) => {
	const { locales, defaultLocale } = loadLocales();

	// Langues proposées = langues déclarées dans data/locales.yml et traduites côté interface.
	const supported = locales.filter((locale) => isUiLocale(locale.code));
	const requested = cookies.get('lang') ?? '';
	const locale = supported.some((item) => item.code === requested)
		? requested
		: supported.some((item) => item.code === defaultLocale)
			? defaultLocale
			: 'fr';

	return {
		locale,
		locales: supported.map((item) => ({ code: item.code, label: item.label })),
		nav: navItems.map((item) => ({
			href: item.href,
			icon: item.icon,
			label: translate(item.label, locale, defaultLocale),
			description: item.description ? translate(item.description, locale, defaultLocale) : ''
		})),
		strings: ui(locale)
	};
};
