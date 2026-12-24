import type {ComponentProps} from 'react';
import {useI18n} from '~/lib/useI18n';
import {AutoLang} from '~/components/AutoLang';
import {ProductPrice} from '~/components/ProductPrice';
import {Doodle} from '~/components/illustrations';
import type {DoodleName} from '~/components/illustrations';

type PriceProps = ComponentProps<typeof ProductPrice>;

/** Product name (or marketing headline), price and the top three USPs. */
export function ProductHead({
  headlineHtml,
  title,
  isPrint,
  price,
  compareAtPrice,
  note,
  uspIcons,
}: {
  /** Sanitized `marketing.headline_*` HTML, when the merchant set one. */
  headlineHtml?: string | null;
  title: string;
  isPrint: boolean;
  price: PriceProps['price'];
  compareAtPrice: PriceProps['compareAtPrice'];
  /** One plain line under the price (size, what's included). */
  note?: string;
  /** Limit the USPs to these icons when not all of them fit the product. */
  uspIcons?: ReadonlyArray<string>;
}) {
  const {dict} = useI18n();
  const usps = ((dict.usp?.items ?? []) as Array<{icon: string; label: string}>)
    .filter((u) => !uspIcons || uspIcons.includes(u.icon))
    .slice(0, 3);
  return (
    <header className="product-head">
      {headlineHtml ? (
        <h1
          className="pdp-title"
          dangerouslySetInnerHTML={{__html: headlineHtml}}
        />
      ) : (
        <h1 className="pdp-title">
          {/* No marketing headline yet: use the i18n product name.
              Product names stay in English in both locales (owner pref);
              AutoLang marks Latin text lang="en" for screen readers. */}
          {isPrint && dict.printboard?.title ? (
            <AutoLang text={dict.printboard.title} />
          ) : (
            <AutoLang text={title} />
          )}
        </h1>
      )}
      <div className="pdp-price">
        <ProductPrice price={price} compareAtPrice={compareAtPrice} display />
      </div>
      {note ? <p className="pdp-note">{note}</p> : null}
      {usps.length > 0 ? (
        <ul className="pdp-usps" role="list">
          {usps.map((u) => (
            <li key={u.label}>
              <Doodle name={u.icon as DoodleName} size={20} />
              <span>{u.label}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );
}
