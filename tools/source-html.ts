// Helpers partagés pour lire les pages aidedd (import et vérification).

export type Cell = { text: string; colspan: number; rowspan: number };

export const strip = (html: string) =>
	html
		.replace(/<[^>]+>/g, ' ')
		.replace(/&nbsp;/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/&#0?39;|&apos;/g, "'")
		.replace(/&quot;/g, '"')
		.replace(/\s+/g, ' ')
		.trim();

/** Minuscules + apostrophes typographiques normalisées. */
export const plain = (text: string) => text.replace(/[’‘`]/g, "'").toLowerCase();

export const slugify = (text: string) =>
	plain(text)
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '_')
		.replace(/^_+|_+$/g, '');

export function parseTables(html: string): Cell[][][] {
	return [...html.matchAll(/<table[\s\S]*?<\/table>/g)].map((table) =>
		[...table[0].matchAll(/<tr[\s\S]*?<\/tr>/g)].map((row) =>
			[...row[0].matchAll(/<t([hd])([^>]*)>([\s\S]*?)<\/t\1>/g)].map((cell) => ({
				text: strip(cell[3]),
				colspan: Math.max(1, Number(/colspan\s*=\s*["']?(\d+)/i.exec(cell[2])?.[1] ?? 1)),
				rowspan: Math.max(1, Number(/rowspan\s*=\s*["']?(\d+)/i.exec(cell[2])?.[1] ?? 1))
			}))
		)
	);
}

/** Étiquette de chaque colonne, en fusionnant les en-têtes sur plusieurs lignes. */
export function mergedHeader(rows: Cell[][]): string[] {
	const grid: (string | undefined)[][] = [];
	const maxColumns = Math.max(
		...rows.map((row) => row.reduce((sum, cell) => sum + cell.colspan, 0))
	);

	for (const [r, row] of rows.entries()) {
		grid[r] ??= [];
		let column = 0;
		for (const cell of row) {
			while (grid[r][column] !== undefined) column++;
			for (let dr = 0; dr < cell.rowspan; dr++) {
				grid[r + dr] ??= [];
				for (let dc = 0; dc < cell.colspan; dc++) grid[r + dr][column + dc] = cell.text;
			}
			column += cell.colspan;
		}
	}

	const labels: string[] = [];
	for (let column = 0; column < maxColumns; column++) {
		const parts: string[] = [];
		for (let r = 0; r < rows.length; r++) {
			const part = grid[r]?.[column];
			if (part && part !== parts.at(-1)) parts.push(part);
		}
		labels.push(
			parts
				.join(' ')
				.replace(/\s*-\s*/g, ' ')
				.replace(/\s+/g, ' ')
				.trim()
		);
	}
	return labels;
}

export const cellValue = (text: string): number | string => {
	const trimmed = text.trim();
	return /^[+-]?\d+$/.test(trimmed) ? Number(trimmed) : trimmed;
};

/** Nom de capacité comparable : sans compteur « (1) », sans tiret de remplissage. */
export function cleanFeatureName(text: string): string {
	return plain(text)
		.replace(/\s*\([^)]*\)\s*$/, '')
		.replace(/^[-\u2013\u2014\s]+$/, '')
		.trim();
}

/** Cellule de capacité sans contenu : tiret, « Sous-classe de X », « Capacité de sous-classe ». */
export function isFeaturePlaceholder(name: string): boolean {
	const cleaned = cleanFeatureName(name);
	return (
		cleaned.length === 0 ||
		/^[-\u2013\u2014]$/.test(cleaned) ||
		/^sous-classe\b/.test(cleaned) ||
		/^capacité de sous-classe$/.test(cleaned)
	);
}

/** Comparaison tolérante d'une cellule source et d'une valeur YAML (« +2 » vs 2, « 1d6 »). */
export function sameCellValue(source: string | undefined, yaml: unknown): boolean {
	const normalize = (value: unknown) =>
		String(value ?? '')
			.replace(/\s+/g, '')
			.replace(/^\+/, '')
			.toLowerCase();
	return normalize(source) === normalize(yaml);
}
