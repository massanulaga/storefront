import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const getAccountAuthState = vi.fn();
const getPublishedProductQuestions = vi.fn();

vi.mock("next/link", async () => {
	const { createElement } = await import("react");
	return {
		default: (props: Record<string, unknown>) => createElement("a", { ...props, href: props.href as string }),
	};
});
vi.mock("next-intl/server", () => ({
	getTranslations: async () => (key: string, values?: Record<string, unknown>) =>
		values ? `${key}:${JSON.stringify(values)}` : key,
}));
vi.mock("@/app/(storefront)/[locale]/[channel]/(main)/account/get-current-user", () => ({
	getAccountAuthState: () => getAccountAuthState(),
}));
vi.mock("@/lib/catalog/get-product-questions", () => ({
	getPublishedProductQuestions: (...args: unknown[]) => getPublishedProductQuestions(...args),
}));
vi.mock("./product-question-form", () => ({
	ProductQuestionForm: () => null,
}));

const { ProductQuestions } = await import("./product-questions");

const published = [
	{
		id: "2",
		text: "Newer question",
		answer: "Newer answer",
		askerFirstName: null,
		createdAt: "2026-12-05T10:00:00Z",
	},
	{
		id: "1",
		text: "Older question",
		answer: "Older answer",
		askerFirstName: "Tom",
		createdAt: "2026-12-01T10:00:00Z",
	},
];

async function render(auth: unknown, questions = published) {
	getAccountAuthState.mockResolvedValue(auth);
	getPublishedProductQuestions.mockResolvedValue(questions);
	const element = await ProductQuestions({ productId: "p1", locale: "en", channel: "default-channel" });
	return renderToStaticMarkup(element as never);
}

describe("ProductQuestions", () => {
	beforeEach(() => {
		getAccountAuthState.mockReset();
		getPublishedProductQuestions.mockReset();
	});

	it("lists the loader's published answers in order, with first name only", async () => {
		const html = await render({ status: "guest" });

		expect(html.indexOf("Newer question")).toBeLessThan(html.indexOf("Older question"));
		expect(html).toContain("Tom");
		expect(html).toContain("anonymousAsker");
	});

	it("shows the empty state when nothing is published", async () => {
		const html = await render({ status: "guest" }, []);

		expect(html).toContain("empty");
		expect(html).not.toContain("Newer question");
	});

	it("shows the sign-in link to a signed-out shopper", async () => {
		const html = await render({ status: "guest" });

		expect(html).toContain('href="/en/default-channel/login"');
		expect(html).toContain("signIn");
	});

	it("hides the sign-in link from a signed-in shopper", async () => {
		const html = await render({ status: "authenticated", user: {} });

		expect(html).not.toContain("/login");
	});

	it("propagates a failed question read", async () => {
		getAccountAuthState.mockResolvedValue({ status: "guest" });
		getPublishedProductQuestions.mockRejectedValue(new Error("down"));

		await expect(
			ProductQuestions({ productId: "p1", locale: "en", channel: "default-channel" }),
		).rejects.toThrow("down");
	});
});
