import { IconStar } from './Icons';

/** Rating summary: big average + 5 to 1 distribution bars, as in the store and product screens. */
export default function RatingBars({
  average,
  counts,
  total,
}: {
  average: string | number | null;
  counts: number[];
  total: number;
}) {
  const avg = Number(average ?? 0);
  const max = Math.max(1, ...counts);
  return (
    <div className="rate-sum">
      <div className="rate-sum-score">
        <b className="num">{avg ? avg.toFixed(1) : '—'}</b>
        <span className="rate-stars" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => (
            <IconStar key={n} size={13} className={n <= Math.round(avg) ? 'on' : ''} />
          ))}
        </span>
        <span className="tiny dim">{total} تقييم</span>
      </div>
      <div className="rate-bars">
        {[5, 4, 3, 2, 1].map((star) => {
          const value = counts[star - 1] ?? 0;
          return (
            <div key={star} className="rate-bar">
              <span className="tiny dim num">{star}</span>
              <span className="rate-track">
                <span className="rate-fill" style={{ width: `${Math.round((value / max) * 100)}%` }} />
              </span>
              <span className="tiny dim num">{value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
