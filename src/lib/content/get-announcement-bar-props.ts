import { ShopAnnouncementDocument } from "@/gql/graphql";
import { liveQuery } from "@/lib/saleor";
import type { AnnouncementBarContent } from "@/lib/content/types";

/**
 * Bar props from the Saleor shop announcement. Null when the switch is off or the
 * message is blank. Dismissal keys on the message text, so a changed message shows again.
 */
export function toAnnouncementBar(shop: {
	announcementBarEnabled: boolean;
	announcementBarMessage: string;
}): AnnouncementBarContent | null {
	const message = shop.announcementBarMessage.trim();
	if (!shop.announcementBarEnabled || !message) return null;

	return { id: "", message, href: null, linkLabel: null, dismissible: true };
}

/** Uncached read, so a message saved in the back office shows on the next page load. */
export async function getAnnouncementBarProps(): Promise<AnnouncementBarContent | null> {
	const result = await liveQuery(ShopAnnouncementDocument);
	if (!result.ok || !result.data.shop) return null;

	return toAnnouncementBar(result.data.shop);
}
