"use server";

import { getAccountAuthState } from "@/app/(storefront)/[locale]/[channel]/(main)/account/get-current-user";
import { QuestionAskDocument } from "@/gql/graphql";
import { PRODUCT_QUESTION_MAX_LENGTH } from "@/lib/catalog/product-question-limits";
import { mutate } from "@/lib/saleor";

export type ProductQuestionActionResult =
	| { success: true }
	| { success: false; reason: "signedOut" | "empty" | "tooLong" | "failed" };

export async function askProductQuestion(
	productId: string,
	text: string,
): Promise<ProductQuestionActionResult> {
	const auth = await getAccountAuthState();
	if (auth.status === "guest") return { success: false, reason: "signedOut" };
	if (auth.status !== "authenticated") return { success: false, reason: "failed" };

	const trimmed = text.trim();
	if (!trimmed) return { success: false, reason: "empty" };
	if (Array.from(trimmed).length > PRODUCT_QUESTION_MAX_LENGTH) return { success: false, reason: "tooLong" };

	const result = await mutate(QuestionAskDocument, { variables: { productId, text: trimmed } });
	if (!result.ok || result.data.questionAsk?.errors.length) return { success: false, reason: "failed" };
	return { success: true };
}
