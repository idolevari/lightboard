import {useI18n} from '~/lib/useI18n';
import {
  SURF_PRINTS,
  printLabel,
  printNames,
  printUrl,
  togglePick,
} from '~/lib/surf-prints';
import type {SurfPrint} from '~/lib/surf-prints';

export const PRINTS_PICKER_ID = 'prints-picker';

/** Live preview: the chosen pictures, framed, on a wall. */
export function PrintsWall({
  prints,
  count,
  white,
  small = false,
}: {
  prints: ReadonlyArray<SurfPrint>;
  count: number;
  white: boolean;
  /** Cart thumbnail size. */
  small?: boolean;
}) {
  const {dict, locale} = useI18n();
  const t = dict.prints;
  const names = printNames(prints, locale);
  return (
    <div
      className={`prints-wall prints-wall--${count}${white ? ' is-white' : ''}${small ? ' prints-wall--small' : ''}`}
      role="img"
      aria-label={names ? `${t.wallLabel}: ${names}` : t.wallEmpty}
    >
      {Array.from({length: count}, (_, i) => {
        const print = prints[i];
        return (
          <div
            className={`prints-frame${print ? '' : ' is-empty'}`}
            key={print?.id ?? `empty-${i}`}
          >
            {print ? (
              <img
                src={printUrl(print, small ? 160 : count === 1 ? 800 : 500)}
                alt=""
                width={1000}
                height={1500}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/** Pick which pictures go in the set (not shown when buying all of them). */
export function PrintsPicker({
  picks,
  count,
  onChange,
}: {
  picks: ReadonlyArray<string>;
  count: number;
  onChange: (picks: Array<string>) => void;
}) {
  const {dict, locale} = useI18n();
  const t = dict.prints;
  const single = count === 1;
  const picked = picks.slice(0, count);
  return (
    <div className="prints-picker" id={PRINTS_PICKER_ID}>
      <div className="prints-picker__head">
        <h2 id="prints-picker-title">
          {single ? t.pickOne : t.pick.replace('{n}', String(count))}
        </h2>
        <p aria-live="polite">
          {t.picked
            .replace('{n}', String(picked.length))
            .replace('{total}', String(count))}
        </p>
      </div>
      <div
        className="prints-picker__grid"
        role={single ? 'radiogroup' : 'group'}
        aria-labelledby="prints-picker-title"
      >
        {SURF_PRINTS.map((print) => {
          const on = picked.includes(print.id);
          return (
            <button
              key={print.id}
              type="button"
              className={`prints-pick${on ? ' on' : ''}`}
              role={single ? 'radio' : 'checkbox'}
              aria-checked={on}
              aria-label={printLabel(print, locale)}
              onClick={() => onChange(togglePick(picked, print.id, count))}
            >
              <img
                src={printUrl(print, 200)}
                alt=""
                width={1000}
                height={1500}
                loading="lazy"
              />
              {on ? (
                <svg
                  className="prints-pick__check"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path d="m5.5 10.5 3 3 6-7" />
                </svg>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
