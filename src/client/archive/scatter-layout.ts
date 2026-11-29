export function scatterPosition(index: number) {
	// The custom lower-left position falls between spiral positions 2 and 3.
	if (index === 3) return { x: -105, y: 250 };
	const positionIndex = index === 4 ? 3 : index;
	const angle = -Math.PI / 2 + positionIndex * Math.PI * (3 - Math.sqrt(5));
	const radius = Math.sqrt(220 ** 2 + 6400 * positionIndex ** 1.5);
	return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
}
