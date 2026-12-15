import { describe, expect, it } from "vitest";
import { defaultStorefrontContent } from "@/lib/content/defaults";
import { mergeStorefrontContent } from "@/lib/content/merge";
import { mapChromePage } from "@/lib/content/saleor/mappers/chrome";
import type { StorefrontContentPageFragment } from "@/gql/graphql";

describe("mapChromePage", () => {
	it("ignores announcement attributes on the chrome page", () => {
		const page: StorefrontContentPageFragment = {
			slug: "storefront-chrome",
			isPublished: true,
			pageType: { slug: "storefront-chrome" },
			assignedAttributes: [{ attribute: { slug: "announcement-message" }, plainText: "Sale on now" }],
		};

		const merged = mergeStorefrontContent(defaultStorefrontContent, mapChromePage(page));

		expect(merged).toEqual(defaultStorefrontContent);
		expect("announcementBar" in merged.chrome).toBe(false);
	});

	it("maps nav labels", () => {
		const page: StorefrontContentPageFragment = {
			slug: "storefront-chrome",
			isPublished: true,
			pageType: { slug: "storefront-chrome" },
			assignedAttributes: [{ attribute: { slug: "nav-all-products-label" }, plainText: "Alle" }],
		};

		const merged = mergeStorefrontContent(defaultStorefrontContent, mapChromePage(page));

		expect(merged.chrome.nav.allProductsLabel).toBe("Alle");
	});
});
