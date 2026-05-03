const StatsKpi = ({ counts, loading }) => {
  const data = [
    {
      label: "Total Products",
      value: counts?.total ?? 0,
      color: "text-stone-800",
    },
    {
      label: "Synced",
      value: counts?.synced ?? 0,
      color: "text-emerald-700",
    },
    {
      label: "Outdated",
      value: counts?.outdated ?? 0,
      color: "text-amber-700",
    },
    {
      label: "Conflicts",
      value: counts?.conflict ?? 0,
      color: "text-red-700",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
      {data.map(({ label, value, color }) => (
        <div
          key={label}
          className="bg-white rounded-xl border border-stone-200 px-5 py-4"
        >
          <p className="text-xs text-stone-400 font-mono uppercase tracking-widest mb-2">
            {label}
          </p>

          {loading ? (
            <div className="h-7 w-16 rounded-md bg-stone-200 animate-pulse" />
          ) : (
            <p className={`text-2xl font-semibold font-mono ${color}`}>
              {value}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

export default StatsKpi;
