import { ARCHIVE_PATH } from "../shared/archive.ts";

export default {
	fetch(request, env) {
		const { pathname } = new URL(request.url);
		if (pathname === ARCHIVE_PATH || pathname.startsWith(`${ARCHIVE_PATH}/`) || pathname.startsWith("/photos/")) {
			return env.ARCHIVE_READER.fetch(request);
		}
		return new Response("Not Found", { status: 404 });
	},
} satisfies ExportedHandler<{ ARCHIVE_READER: Fetcher }>;
