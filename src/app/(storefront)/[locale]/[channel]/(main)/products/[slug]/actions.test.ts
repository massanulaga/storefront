import { beforeEach, describe, expect, it, vi } from "vitest";

const mutate = vi.fn();
const getAccountAuthState = vi.fn();

vi.mock("@/lib/saleor", () => ({ mutate: (...args: unknown[]) => mutate(...args) }));
vi.mock("@/app/(storefront)/[locale]/[channel]/(main)/account/get-current-user", () => ({
	getAccountAuthState: () => getAccountAuthState(),
}));

const { askProductQuestion } = await import("./actions");

const authenticated = { status: "authenticated", user: { id: "customer-1" } };

describe("askProductQuestion", () => {
	beforeEach(() => {
		mutate.mockReset();
		getAccountAuthState.mockReset();
	});

	it("refuses a signed-out shopper without calling the mutation", async () => {
		getAccountAuthState.mockResolvedValue({ status: "guest" });

		expect(await askProductQuestion("p1", "Does it shrink?")).toEqual({
			success: false,
			reason: "signedOut",
		});
		expect(mutate).not.toHaveBeenCalled();
	});

	it("refuses an empty or whitespace-only question", async () => {
		getAccountAuthState.mockResolvedValue(authenticated);

		expect(await askProductQuestion("p1", "   ")).toEqual({ success: false, reason: "empty" });
		expect(mutate).not.toHaveBeenCalled();
	});

	it("accepts exactly 500 characters and rejects 501", async () => {
		getAccountAuthState.mockResolvedValue(authenticated);
		mutate.mockResolvedValue({ ok: true, data: { questionAsk: { errors: [] } } });

		expect(await askProductQuestion("p1", "a".repeat(500))).toEqual({ success: true });
		expect(await askProductQuestion("p1", "a".repeat(501))).toEqual({ success: false, reason: "tooLong" });
		expect(mutate).toHaveBeenCalledTimes(1);
	});

	it("counts characters, not UTF-16 units, when checking the limit", async () => {
		getAccountAuthState.mockResolvedValue(authenticated);
		mutate.mockResolvedValue({ ok: true, data: { questionAsk: { errors: [] } } });

		expect(await askProductQuestion("p1", "😀".repeat(500))).toEqual({ success: true });
		expect(await askProductQuestion("p1", "😀".repeat(501))).toEqual({ success: false, reason: "tooLong" });
	});

	it("trims the text before sending", async () => {
		getAccountAuthState.mockResolvedValue(authenticated);
		mutate.mockResolvedValue({ ok: true, data: { questionAsk: { errors: [] } } });

		await askProductQuestion("p1", "  Is it washable?  ");

		expect(mutate).toHaveBeenCalledWith(expect.anything(), {
			variables: { productId: "p1", text: "Is it washable?" },
		});
	});

	it("reports failure when Saleor returns errors or the request fails", async () => {
		getAccountAuthState.mockResolvedValue(authenticated);
		mutate.mockResolvedValueOnce({ ok: true, data: { questionAsk: { errors: [{ code: "LIMIT" }] } } });
		mutate.mockResolvedValueOnce({ ok: false, error: { message: "down" } });

		expect(await askProductQuestion("p1", "Question")).toEqual({ success: false, reason: "failed" });
		expect(await askProductQuestion("p1", "Question")).toEqual({ success: false, reason: "failed" });
	});
});
