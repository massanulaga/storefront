import "server-only";

import { ProductQuestionsDocument } from "@/gql/graphql";
import { liveQuery } from "@/lib/saleor";

export interface PublishedProductQuestion {
	id: string;
	text: string;
	answer: string;
	askerFirstName: string | null;
	createdAt: string;
}

/**
 * Published questions for a product, newest first. Only PUBLISHED questions are
 * returned; a Saleor failure throws so the route's error handling applies.
 */
export async function getPublishedProductQuestions(productId: string): Promise<PublishedProductQuestion[]> {
	const result = await liveQuery(ProductQuestionsDocument, { variables: { productId } });
	if (!result.ok) throw new Error("[pdp] productQuestions could not be read");

	return (result.data.productQuestions ?? [])
		.filter((question) => question.status === "PUBLISHED")
		.map(({ id, text, answer, askerFirstName, createdAt }) => ({
			id,
			text,
			answer,
			askerFirstName: askerFirstName ?? null,
			createdAt,
		}))
		.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}
