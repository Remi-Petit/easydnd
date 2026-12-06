import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent }) => {
	const { nav, strings } = await parent();
	return { cards: nav.filter((item) => item.href !== '/'), strings };
};
