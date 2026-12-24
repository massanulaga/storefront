import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const messagesDir = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../messages");
const locales = ["en", "de", "fi", "fr", "ja", "ko", "nb", "pl"];

function readNote(locale: string): unknown {
	const messages = JSON.parse(readFileSync(resolve(messagesDir, `${locale}.json`), "utf-8")) as {
		pdp?: { freeShippingNote?: unknown };
	};
	return messages.pdp?.freeShippingNote;
}

describe("pdp.freeShippingNote", () => {
	it("has the exact English copy", () => {
		expect(readNote("en")).toBe("Free shipping on orders over {freeShippingThreshold}");
	});

	it.each(locales)("has a non-empty string in %s", (locale) => {
		const note = readNote(locale);
		expect(typeof note).toBe("string");
		expect((note as string).trim().length).toBeGreaterThan(0);
	});
});
