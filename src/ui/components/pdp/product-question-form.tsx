"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { askProductQuestion } from "@/app/(storefront)/[locale]/[channel]/(main)/products/[slug]/actions";
import { PRODUCT_QUESTION_MAX_LENGTH } from "@/lib/catalog/product-question-limits";
import { Button } from "@/ui/components/ui/button";

export function ProductQuestionForm({ productId }: { productId: string }) {
	const t = useTranslations("pdp.questions");
	const [text, setText] = useState("");
	const [sent, setSent] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [pending, startTransition] = useTransition();

	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		startTransition(async () => {
			const result = await askProductQuestion(productId, text);
			if (result.success) {
				setText("");
				setSent(true);
				setError(null);
				return;
			}
			setSent(false);
			setError(
				result.reason === "empty"
					? t("emptyError")
					: result.reason === "tooLong"
						? t("tooLong")
						: t("failed"),
			);
		});
	};

	return (
		<form onSubmit={submit} className="mt-6 space-y-2">
			<label htmlFor="product-question" className="block text-base font-medium">
				{t("formHeading")}
			</label>
			<textarea
				id="product-question"
				name="question"
				value={text}
				maxLength={PRODUCT_QUESTION_MAX_LENGTH}
				placeholder={t("placeholder")}
				onChange={(event) => {
					setText(event.target.value);
					setSent(false);
				}}
				rows={3}
				className="w-full rounded-md border border-border bg-background p-3 text-base"
			/>
			<div className="flex items-center justify-between gap-4">
				<p className="text-sm text-muted-foreground">{t("counter", { count: Array.from(text).length })}</p>
				<Button type="submit" variant="outline-solid" disabled={pending}>
					{t("send")}
				</Button>
			</div>
			{sent && (
				<p role="status" className="text-sm text-muted-foreground">
					{t("thanks")}
				</p>
			)}
			{error && (
				<p role="alert" className="text-sm text-destructive">
					{error}
				</p>
			)}
		</form>
	);
}
