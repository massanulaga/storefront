import { STOREFRONT_PAGE_TYPES } from "@/lib/content/constants";
import { STOREFRONT_CHROME_ATTRIBUTES as A } from "@/lib/content/attribute-slugs";
import type { StorefrontContentPageFragment } from "@/gql/graphql";
import type { PartialStorefrontContent } from "@/lib/content/saleor/types";
import { attrText, buildAttributeMap } from "@/lib/content/saleor/attributes";
import { omitEmpty } from "@/lib/content/saleor/omit-empty";

export function mapChromePage(page: StorefrontContentPageFragment | null): PartialStorefrontContent {
	if (!page || page.pageType.slug !== STOREFRONT_PAGE_TYPES.chrome) return {};

	const attrs = buildAttributeMap(page);
	const partial: PartialStorefrontContent = { chrome: {} };

	const allProductsLabel = attrText(attrs, A.navAllProductsLabel);
	const viewAllLabel = attrText(attrs, A.navViewAllLabel);
	if (allProductsLabel || viewAllLabel) {
		partial.chrome!.nav = omitEmpty({
			allProductsLabel,
			viewAllLabel,
		});
	}

	return partial.chrome!.nav ? partial : {};
}
