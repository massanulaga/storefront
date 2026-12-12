import { beforeEach, describe, expect, it, vi } from "vitest";

const liveQuery = vi.fn();

vi.mock("server-only", () => ({}));
vi.mock("@/lib/saleor", () => ({ liveQuery: (...args: unknown[]) => liveQuery(...args) }));

const { getPublishedProductQuestions } = await import("./get-product-questions");

describe("getPublishedProductQuestions", () => {
	beforeEach(() => {
		liveQuery.mockReset();
	});

	it("returns only published questions, newest first, with the first name or null", async () => {
		liveQuery.mockResolvedValue({
			ok: true,
			data: {
				productQuestions: [
					{
						id: "1",
						text: "Older",
						answer: "A1",
						status: "PUBLISHED",
						askerFirstName: "Tom",
						createdAt: "2026-12-01T10:00:00Z",
					},
					{
						id: "2",
						text: "Newer",
						answer: "A2",
						status: "PUBLISHED",
						askerFirstName: null,
						createdAt: "2026-12-05T10:00:00Z",
					},
					{
						id: "3",
						text: "Waiting",
						answer: "",
						status: "WAITING",
						askerFirstName: "Maya",
						createdAt: "2026-12-09T10:00:00Z",
					},
					{
						id: "4",
						text: "Hidden",
						answer: "A4",
						status: "HIDDEN",
						askerFirstName: "Ben",
						createdAt: "2026-12-10T10:00:00Z",
					},
				],
			},
		});

		const result = await getPublishedProductQuestions("p1");

		expect(result.map((question) => question.id)).toEqual(["2", "1"]);
		expect(result[1]).toEqual({
			id: "1",
			text: "Older",
			answer: "A1",
			askerFirstName: "Tom",
			createdAt: "2026-12-01T10:00:00Z",
		});
		expect(result[0].askerFirstName).toBeNull();
	});

	it("returns an empty list when the product has no questions", async () => {
		liveQuery.mockResolvedValue({ ok: true, data: { productQuestions: null } });

		expect(await getPublishedProductQuestions("p1")).toEqual([]);
	});

	it("throws when Saleor cannot be read", async () => {
		liveQuery.mockResolvedValue({ ok: false, error: { message: "down" } });

		await expect(getPublishedProductQuestions("p1")).rejects.toThrow("productQuestions could not be read");
	});
});
