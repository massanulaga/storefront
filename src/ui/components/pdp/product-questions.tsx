import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getAccountAuthState } from "@/app/(storefront)/[locale]/[channel]/(main)/account/get-current-user";
import { resolveLocaleFromSlug } from "@/config/locale";
import { getPublishedProductQuestions } from "@/lib/catalog/get-product-questions";
import { buildStorefrontPath } from "@/lib/storefront-path";
import { ProductQuestionForm } from "./product-question-form";

interface ProductQuestionsProps {
	productId: string;
	locale: string;
	channel: string;
}

export async function ProductQuestions({ productId, locale, channel }: ProductQuestionsProps) {
	const [t, auth, questions] = await Promise.all([
		getTranslations({ locale, namespace: "pdp.questions" }),
		getAccountAuthState(),
		getPublishedProductQuestions(productId),
	]);

	const dateFormat = new Intl.DateTimeFormat(resolveLocaleFromSlug(locale).bcp47, { dateStyle: "medium" });

	return (
		<section aria-labelledby="product-questions-heading" className="mt-12 border-t border-border pt-8">
			<h2 id="product-questions-heading" className="text-h3">
				{t("heading")}
			</h2>

			{questions.length === 0 ? (
				<p className="mt-4 text-muted-foreground">{t("empty")}</p>
			) : (
				<>
					<p className="mt-2 text-sm text-muted-foreground">
						{t("countAnswered", { count: questions.length })}
					</p>
					<ul className="mt-4 space-y-6">
						{questions.map((question) => (
							<li key={question.id} className="space-y-2">
								<p className="text-sm text-muted-foreground">
									{t("askedOn", {
										name: question.askerFirstName ?? t("anonymousAsker"),
										date: dateFormat.format(new Date(question.createdAt)),
									})}
								</p>
								<p className="font-medium">{question.text}</p>
								<p>
									<span className="font-medium">{t("answerLabel")}</span> {question.answer}
								</p>
							</li>
						))}
					</ul>
				</>
			)}

			{auth.status === "authenticated" ? (
				<ProductQuestionForm productId={productId} />
			) : (
				<p className="mt-6">
					{t("signedOut")}{" "}
					<Link href={buildStorefrontPath(locale, channel, "/login")} className="underline">
						{t("signIn")}
					</Link>
				</p>
			)}
		</section>
	);
}
