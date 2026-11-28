import { PHOTOS } from "../data/photos.ts";
import type { ArchiveDetail, ArchiveSummary } from "../shared/archive.ts";
import { ARCHIVE_ID_PATTERN, ARCHIVE_PATH, orbShapeIndex } from "../shared/archive.ts";
import { normalizeNickname } from "../shared/nickname.ts";
import type { PublicResult, ResultUpload } from "../shared/result.ts";
import type { ResultsEnv } from "./handler.ts";

const PREFIX = "archive:";
const NO_STORE = { "Cache-Control": "no-store" };
const PHOTOS_BY_ID = new Map(PHOTOS.filter((photo) => photo.shareAllowed && photo.creditName).map((photo) => [photo.id, photo]));

type ArchiveMetadata = Omit<ArchiveSummary, "id"> & { createdAt: number };
type StoredDetail = { name: string; photoIds: readonly string[] };

export function parseArchivePublication(value: unknown): NonNullable<ResultUpload["archive"]> | null {
	if (typeof value !== "object" || value === null) return null;
	const { id, nickname, createdAt } = value as Record<string, unknown>;
	if (typeof id !== "string" || !ARCHIVE_ID_PATTERN.test(id)) return null;
	if (typeof nickname !== "string" || normalizeNickname(nickname) !== nickname) return null;
	if (typeof createdAt !== "number" || !Number.isSafeInteger(createdAt) || createdAt < 0) return null;
	return { id, nickname, createdAt };
}

/** 一覧用の情報はKVメタデータへ入れ、写真と色名は詳細を開いた時に読む。 */
export function storeArchiveEntry(
	kv: ResultsEnv["RESULTS"],
	publication: NonNullable<ResultUpload["archive"]>,
	result: PublicResult,
	expiration: number,
): Promise<void> {
	const metadata: ArchiveMetadata = {
		nickname: publication.nickname,
		createdAt: publication.createdAt,
		colors: [result.colors[0].id, result.colors[1].id],
		orbShape: orbShapeIndex(result.id),
	};
	const detail: StoredDetail = { name: result.name, photoIds: result.photoIds };
	return kv.put(PREFIX + publication.id, JSON.stringify(detail), { expiration, metadata });
}

async function listEntries(kv: ResultsEnv["RESULTS"]): Promise<ArchiveSummary[]> {
	const entries: (ArchiveSummary & { createdAt: number })[] = [];
	let cursor: string | undefined;
	do {
		const page = await kv.list<ArchiveMetadata>({ prefix: PREFIX, cursor });
		for (const { name, metadata } of page.keys) {
			if (!metadata) continue;
			entries.push({ id: name.slice(PREFIX.length), ...metadata });
		}
		cursor = page.list_complete ? undefined : page.cursor;
	} while (cursor);
	entries.sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));
	return entries.map(({ id, nickname, colors, orbShape }) => ({ id, nickname, colors, orbShape }));
}

/** アーカイブWorkerからのサービスバインディングでだけ受ける。 */
export async function readArchive(request: Request, env: ResultsEnv): Promise<Response> {
	const { pathname } = new URL(request.url);
	const until = Date.parse(env.RESULTS_PUBLISHED_UNTIL);
	if (!Number.isFinite(until) || Date.now() >= until) {
		return new Response("Archive is no longer published", { status: 410, headers: NO_STORE });
	}
	const photo = pathname.match(/^\/photos\/([a-z0-9-]+)\.(?:avif|jpg)$/);
	if (photo && PHOTOS_BY_ID.has(photo[1]) && (request.method === "GET" || request.method === "HEAD")) {
		return env.ASSETS.fetch(request);
	}
	if (request.method === "GET") {
		if (pathname === ARCHIVE_PATH) {
			return Response.json(await listEntries(env.RESULTS), { headers: NO_STORE });
		}
		const id = pathname.slice(ARCHIVE_PATH.length + 1);
		if (pathname.startsWith(`${ARCHIVE_PATH}/`) && ARCHIVE_ID_PATTERN.test(id)) {
			const raw = await env.RESULTS.get(PREFIX + id, "text");
			if (raw) {
				const { name, photoIds } = JSON.parse(raw) as StoredDetail;
				const photos = [...new Set(photoIds)].flatMap((photoId) => {
					const creditName = PHOTOS_BY_ID.get(photoId)?.creditName;
					return creditName ? [{ id: photoId, creditName }] : [];
				});
				return Response.json({ name, photos } satisfies ArchiveDetail, { headers: NO_STORE });
			}
		}
	}
	return new Response("Not Found", { status: 404, headers: NO_STORE });
}
