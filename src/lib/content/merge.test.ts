import { describe, expect, it } from "vitest";
import { defaultStorefrontContent } from "@/lib/content/defaults";
import { mergeStorefrontContent } from "@/lib/content/merge";

describe("mergeStorefrontContent", () => {
	it("returns defaults when override is empty", () => {
		expect(mergeStorefrontContent(defaultStorefrontContent, {})).toEqual(defaultStorefrontContent);
	});

	it("merges policy fields without dropping sibling defaults", () => {
		const merged = mergeStorefrontContent(defaultStorefrontContent, {
			policies: {
				shipping: { freeShippingThreshold: 300 },
				returns: { windowDays: 45 },
			},
		});

		expect(merged.policies.shipping.freeShippingThreshold).toBe(300);
		expect(merged.policies.returns.windowDays).toBe(45);
	});

	it("merges nav labels without dropping defaults", () => {
		const merged = mergeStorefrontContent(defaultStorefrontContent, {
			chrome: {
				nav: { allProductsLabel: "Alle" },
			},
		});

		expect(merged.chrome.nav.allProductsLabel).toBe("Alle");
		expect(merged.chrome.nav.viewAllLabel).toBe(defaultStorefrontContent.chrome.nav.viewAllLabel);
	});

	it("replaces homepage paragraph arrays when provided", () => {
		const merged = mergeStorefrontContent(defaultStorefrontContent, {
			surfaces: {
				homepage: {
					brandStory: {
						paragraphs: ["Only this paragraph"],
					},
				},
			},
		});

		expect(merged.surfaces.homepage.brandStory.paragraphs).toEqual(["Only this paragraph"]);
	});

	it("keeps default paragraphs when override sends an empty array", () => {
		const merged = mergeStorefrontContent(defaultStorefrontContent, {
			surfaces: {
				homepage: {
					editorial: {
						paragraphs: [],
					},
				},
			},
		});

		expect(merged.surfaces.homepage.editorial.paragraphs).toEqual(
			defaultStorefrontContent.surfaces.homepage.editorial.paragraphs,
		);
	});
});
