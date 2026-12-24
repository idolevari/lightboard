import {describe, expect, it} from 'vitest';
import {
  PRINTS_ATTR,
  SURF_PRINTS,
  chosenPrints,
  isWhiteFrame,
  printAttributes,
  printCount,
  printsFromAttributes,
  togglePick,
  withDefaultPrintOptions,
} from '~/lib/surf-prints';

const pictures = (value: string) => [{name: 'Pictures', value}];
const hebrew = (value: string) => [{name: 'תמונות', value}];

describe('withDefaultPrintOptions', () => {
  it('opens on the full set, even with ad tracking parameters', () => {
    const options = withDefaultPrintOptions([
      {name: 'utm_source', value: 'instagram'},
    ]);
    expect(options).toContainEqual({name: 'תמונות', value: 'כל השש'});
    expect(options).toContainEqual({name: 'מסגרת', value: 'עץ טבעי'});
    expect(options).toContainEqual({name: 'Pictures', value: '6 pictures'});
    expect(options).toContainEqual({name: 'Frame', value: 'Natural wood'});
  });

  it('keeps what the link asks for and fills in the rest', () => {
    const options = withDefaultPrintOptions(hebrew('תמונה אחת'));
    expect(options.filter((o) => o.name === 'תמונות')).toEqual(
      hebrew('תמונה אחת'),
    );
    expect(options).toContainEqual({name: 'מסגרת', value: 'עץ טבעי'});
  });
});

describe('printCount', () => {
  it('reads the number from the variant', () => {
    expect(printCount(pictures('1 picture'))).toBe(1);
    expect(printCount(pictures('3 pictures'))).toBe(3);
    expect(printCount(pictures('6 pictures'))).toBe(6);
    expect(printCount(hebrew('תמונה אחת'))).toBe(1);
    expect(printCount(hebrew('3 תמונות'))).toBe(3);
    expect(printCount(hebrew('כל השש'))).toBe(6);
  });

  it('is 0 for a value it does not know', () => {
    expect(printCount(undefined)).toBe(0);
    expect(printCount(pictures('all'))).toBe(0);
    expect(printCount(pictures('constructor'))).toBe(0);
  });
});

describe('isWhiteFrame', () => {
  it('knows the frame in both languages', () => {
    expect(isWhiteFrame([{name: 'מסגרת', value: 'לבן'}])).toBe(true);
    expect(isWhiteFrame([{name: 'Frame', value: 'White'}])).toBe(true);
    expect(isWhiteFrame([{name: 'מסגרת', value: 'עץ טבעי'}])).toBe(false);
    expect(isWhiteFrame(undefined)).toBe(false);
  });
});

describe('togglePick', () => {
  it('adds and removes pictures', () => {
    expect(togglePick(['van'], 'ocean', 3)).toEqual(['van', 'ocean']);
    expect(togglePick(['van', 'ocean'], 'van', 3)).toEqual(['ocean']);
  });

  it('drops the earliest pick when the set is full', () => {
    expect(togglePick(['van', 'ocean', 'palms'], 'surfer', 3)).toEqual([
      'ocean',
      'palms',
      'surfer',
    ]);
  });

  it('one picture behaves like radio buttons', () => {
    expect(togglePick(['van'], 'ocean', 1)).toEqual(['ocean']);
    expect(togglePick(['van'], 'van', 1)).toEqual(['van']);
  });
});

describe('what goes on the order', () => {
  it('needs exactly the number of pictures that was paid for', () => {
    const two = chosenPrints(['van', 'ocean'], 3);
    expect(printAttributes(two, 3, 'he')).toBeNull();
    expect(printAttributes([], 0, 'he')).toBeNull();
  });

  it('lists the names for the studio and the ids for the cart', () => {
    const picks = chosenPrints(['van', 'ocean', 'palms'], 3);
    expect(printAttributes(picks, 3, 'he')).toEqual([
      {key: 'נבחרו', value: 'ואן, ים, דקלים'},
      {key: PRINTS_ATTR.ids, value: 'van,ocean,palms'},
    ]);
    expect(printAttributes(picks, 3, 'en')?.[0]).toEqual({
      key: 'Prints',
      value: 'Van, Ocean, Palm trees',
    });
  });

  it('the full set includes every picture without picking', () => {
    expect(chosenPrints([], 6)).toHaveLength(SURF_PRINTS.length);
  });

  it('going from 3 pictures to 1 keeps only the first pick', () => {
    expect(chosenPrints(['van', 'ocean', 'palms'], 1).map((p) => p.id)).toEqual(
      ['van'],
    );
  });
});

describe('printsFromAttributes', () => {
  it('keeps the order the buyer picked, without repeats', () => {
    const line = [{key: PRINTS_ATTR.ids, value: 'van,ocean,van,surfer'}];
    expect(printsFromAttributes(line).map((p) => p.id)).toEqual([
      'van',
      'ocean',
      'surfer',
    ]);
  });

  it('ignores ids we do not sell', () => {
    const line = [{key: PRINTS_ATTR.ids, value: 'van,https://evil.test/x.png'}];
    expect(printsFromAttributes(line).map((p) => p.id)).toEqual(['van']);
    expect(printsFromAttributes([{key: 'Photo 1', value: 'x'}])).toEqual([]);
    expect(printsFromAttributes(null)).toEqual([]);
  });
});
