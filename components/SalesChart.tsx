/** Seven-day sales bars for the merchant home. Pure CSS, no chart library. */
export default function SalesChart({ days }: { days: { label: string; value: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.value));
  return (
    <div className="chart" role="img" aria-label="مبيعات آخر 7 أيام">
      {days.map((d, i) => (
        <div key={`${d.label}-${i}`} className="chart-col">
          <span className="chart-bar">
            <span className="chart-fill" style={{ height: `${Math.max(6, Math.round((d.value / max) * 100))}%` }} />
          </span>
          <span className="chart-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
