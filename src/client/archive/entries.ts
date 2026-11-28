import { PALETTE } from "../../data/palette.ts";
import type { ArchiveSummary } from "../../shared/archive.ts";
import { baseColor } from "../../shared/palette.ts";
import { coloredOrb, ORB_SHAPES } from "./orb-shapes.ts";
import { scatterPosition } from "./scatter-layout.ts";

export interface ArchiveEntry extends ArchiveSummary {
	scatterImage: string;
	gridImage: string;
	x: number;
	y: number;
}

const colors = new Map(PALETTE.colors.map((color) => [color.id, baseColor(color)]));

export function archiveEntries(summaries: readonly ArchiveSummary[]): ArchiveEntry[] {
	return summaries.flatMap((summary, index) => {
		const shape = ORB_SHAPES[summary.orbShape];
		const first = colors.get(summary.colors[0]);
		const second = colors.get(summary.colors[1]);
		if (!shape || !first || !second) return [];
		const image = coloredOrb(shape, first, second);
		return [{ ...summary, scatterImage: image, gridImage: image, ...scatterPosition(index) }];
	});
}
