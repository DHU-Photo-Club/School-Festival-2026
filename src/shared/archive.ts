import type { PaletteId } from "./types.ts";

export const ARCHIVE_ID_PATTERN = /^[0-9a-f]{32}$/;
export const ARCHIVE_PATH = "/api/archive";

export interface ArchiveSummary {
	id: string;
	nickname: string;
	colors: readonly [PaletteId, PaletteId];
	orbShape: number;
}

export interface ArchivePhoto {
	id: string;
	creditName: string | null;
}

export interface ArchiveDetail {
	name: string;
	photos: readonly ArchivePhoto[];
}

/** iPadとアーカイブで同じオーブの形を選ぶ。公開IDから個別結果のIDを参照する必要がない。 */
export function orbShapeIndex(resultId: string): number {
	let hash = 2166136261;
	for (const char of resultId) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
	return (hash >>> 0) % 5;
}
