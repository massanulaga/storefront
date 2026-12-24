import { type ComponentType, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";

import en from "../../../../messages/en.json";
import { AddToCart } from "./add-to-cart";
import { VariantSectionFallback } from "./variant-section-fallback";

const NOTE = "Free shipping on orders over $75.00";
const NOTE_MARKUP = `<p class="text-center text-xs text-muted-foreground">${NOTE}</p>`;

describe("free shipping note in the buy box", () => {
	it("renders the note directly under the add-to-bag button in the muted style", () => {
		const Provider = NextIntlClientProvider as ComponentType<{
			locale: string;
			timeZone: string;
			messages: Record<string, unknown>;
		}>;
		const html = renderToStaticMarkup(
			createElement(
				Provider,
				{ locale: "en", timeZone: "UTC", messages: { pdp: en.pdp } },
				createElement(AddToCart, {
					price: "$90.00",
					secureCheckoutLabel: "Secure checkout",
					freeShippingNote: NOTE,
				}),
			),
		);
		expect(html).toContain(NOTE_MARKUP);
		expect(html.indexOf("Add to bag")).toBeLessThan(html.indexOf(NOTE));
		expect(html.indexOf(NOTE)).toBeLessThan(html.indexOf("Secure checkout"));
	});

	it("renders the note in the static pre-hydration fallback", () => {
		const html = renderToStaticMarkup(
			createElement(VariantSectionFallback, {
				price: "$90.00",
				selectOptionsLabel: "Select options",
				secureCheckoutLabel: "Secure checkout",
				freeShippingNote: NOTE,
			}),
		);
		expect(html).toContain(NOTE_MARKUP);
		expect(html.indexOf("Select options")).toBeLessThan(html.indexOf(NOTE));
		expect(html.indexOf(NOTE)).toBeLessThan(html.indexOf("Secure checkout"));
	});
});
