import type { ArchiveDetail } from "../../shared/archive.ts";

export interface ArchivePhoto {
	id: string;
	src: string;
	fullSrc: string;
	alt: string;
	creditName: string | null;
}

export interface ArchiveDetailData {
	colorName: string;
	photos: ArchivePhoto[];
}

export function archiveDetail({ name, photos }: ArchiveDetail): ArchiveDetailData {
	return {
		colorName: name,
		photos: photos.map(({ id, creditName }, index) => ({
			id,
			src: `/photos/${encodeURIComponent(id)}.avif`,
			fullSrc: `/photos/${encodeURIComponent(id)}.jpg`,
			alt: `展示写真 ${index + 1}`,
			creditName,
		})),
	};
}
