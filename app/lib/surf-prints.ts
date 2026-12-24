/**
 * Surf Prints: six framed 20×30 cm pictures, sold as 1, 3 or all 6.
 *
 * The number of pictures and the frame are Shopify variants. Their names are
 * Hebrew in Shopify with an English translation, because checkout shows them
 * as they are; both languages are listed in PICTURE_COUNTS and WHITE_FRAMES
 * below, so renaming one in Shopify needs a change here too. Which pictures
 * the buyer wants is a cart line attribute, so the studio sees the names on
 * the order.
 *
 * TO ADD OR REPLACE A PICTURE (owner): upload a web-size copy (1000×1500) in
 * Shopify Admin → Content → Files and edit the entry below. Keep the `id`
 * stable: it is saved on carts and orders. "6 pictures" means all of them,
 * so a longer list also needs a new variant in Shopify.
 */
import {withParams} from '~/lib/photos';

export const SURF_PRINTS_HANDLE = 'surf-prints';

/** The "how many" option, by its Shopify name in each language. */
const PICTURES_OPTION = new Set(['תמונות', 'Pictures']);

const PICTURE_COUNTS: Record<string, number> = {
  'תמונה אחת': 1,
  '3 תמונות': 3,
  'כל השש': 6,
  '1 picture': 1,
  '3 pictures': 3,
  '6 pictures': 6,
};

const WHITE_FRAMES = new Set(['לבן', 'White']);

/**
 * What the page opens on when the link doesn't name a variant. Shopify
 * ignores the pair that isn't in the page's language.
 */
export const PRINTS_DEFAULT_OPTIONS = [
  {name: 'תמונות', value: 'כל השש'},
  {name: 'מסגרת', value: 'עץ טבעי'},
  {name: 'Pictures', value: '6 pictures'},
  {name: 'Frame', value: 'Natural wood'},
];

/** Cart line attributes. Shopify hides keys starting with `_` at checkout. */
export const PRINTS_ATTR = {
  names: {he: 'נבחרו', en: 'Prints'},
  ids: '_Print IDs',
} as const;

export type SurfPrint = {
  id: string;
  label: {he: string; en: string};
  url: string;
};

const FILES = 'https://cdn.shopify.com/s/files/1/0982/9325/2392/files';

export const SURF_PRINTS: ReadonlyArray<SurfPrint> = [
  {
    id: 'san-diego',
    label: {he: 'סן דייגו', en: 'San Diego'},
    url: `${FILES}/surf-print-san-diego.jpg`,
  },
  {
    id: 'palms',
    label: {he: 'דקלים', en: 'Palm trees'},
    url: `${FILES}/surf-print-palms.jpg`,
  },
  {
    id: 'surfer',
    label: {he: 'גולש', en: 'Surfer'},
    url: `${FILES}/surf-print-surfer.jpg`,
  },
  {
    id: 'surfboard',
    label: {he: 'גלשן בחוף', en: 'Surfboard on the beach'},
    url: `${FILES}/surf-print-surfboard.jpg`,
  },
  {
    id: 'ocean',
    label: {he: 'ים', en: 'Ocean'},
    url: `${FILES}/surf-print-ocean.jpg`,
  },
  {
    id: 'van',
    label: {he: 'ואן', en: 'Van'},
    url: `${FILES}/surf-print-van.jpg`,
  },
];

export function isSurfPrints(handle: string | null | undefined): boolean {
  return handle === SURF_PRINTS_HANDLE;
}

type SelectedOption = {name: string; value: string};

/**
 * Fill in the default variant for links that don't name one. Other query
 * parameters (utm_*, fbclid…) arrive here as "options" too, so check by name.
 */
export function withDefaultPrintOptions(
  options: Array<SelectedOption>,
): Array<SelectedOption> {
  const named = new Set(options.map((o) => o.name));
  return [
    ...options,
    ...PRINTS_DEFAULT_OPTIONS.filter((o) => !named.has(o.name)),
  ];
}

/** Pictures in a variant: "3 תמונות" → 3. */
export function printCount(
  options: ReadonlyArray<SelectedOption> | null | undefined,
): number {
  const value = options?.find((o) => isPicturesOption(o.name))?.value;
  return value && Object.hasOwn(PICTURE_COUNTS, value)
    ? PICTURE_COUNTS[value]
    : 0;
}

export function isPicturesOption(name: string): boolean {
  return PICTURES_OPTION.has(name);
}

export function isWhiteFrame(
  options: ReadonlyArray<SelectedOption> | null | undefined,
): boolean {
  return Boolean(options?.some((o) => WHITE_FRAMES.has(o.value)));
}

/**
 * Tap a picture: a chosen one is removed, a new one is added. When the set is
 * already full the earliest pick makes room, so a tap always does something.
 */
export function togglePick(
  picks: ReadonlyArray<string>,
  id: string,
  count: number,
): Array<string> {
  if (picks.includes(id)) {
    // One picture works like radio buttons: tapping it again keeps it.
    return count === 1 ? [id] : picks.filter((p) => p !== id);
  }
  return [...picks, id].slice(-count);
}

/** The pictures that go in the frames: all of them, or the buyer's picks. */
export function chosenPrints(
  picks: ReadonlyArray<string>,
  count: number,
): Array<SurfPrint> {
  if (count >= SURF_PRINTS.length) return [...SURF_PRINTS];
  return picks
    .slice(0, count)
    .map((id) => SURF_PRINTS.find((p) => p.id === id))
    .filter((p): p is SurfPrint => Boolean(p));
}

export function printLabel(print: SurfPrint, locale: string): string {
  return locale === 'en' ? print.label.en : print.label.he;
}

export function printNames(
  prints: ReadonlyArray<SurfPrint>,
  locale: string,
): string {
  return prints.map((p) => printLabel(p, locale)).join(', ');
}

export function printUrl(print: SurfPrint, width: number): string {
  return withParams(print.url, `width=${width}`);
}

/** Line attributes, or null while pictures are still missing. */
export function printAttributes(
  prints: ReadonlyArray<SurfPrint>,
  count: number,
  locale: string,
): Array<{key: string; value: string}> | null {
  if (count === 0 || prints.length !== count) return null;
  return [
    {
      key: locale === 'en' ? PRINTS_ATTR.names.en : PRINTS_ATTR.names.he,
      value: printNames(prints, locale),
    },
    {key: PRINTS_ATTR.ids, value: prints.map((p) => p.id).join(',')},
  ];
}

/**
 * Pictures on a cart line. Attributes are buyer-supplied, so only known ids
 * count and the images always come from the list above.
 */
export function printsFromAttributes(
  attributes:
    ReadonlyArray<{key: string; value?: string | null}> | null | undefined,
): Array<SurfPrint> {
  const ids = attributes?.find((a) => a.key === PRINTS_ATTR.ids)?.value;
  if (!ids) return [];
  // In the order they were picked, same as the preview and the order.
  return [...new Set(ids.split(','))]
    .map((id) => SURF_PRINTS.find((p) => p.id === id))
    .filter((p): p is SurfPrint => Boolean(p));
}
