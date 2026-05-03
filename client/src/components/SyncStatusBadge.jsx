const config = {
  SYNCED: {
    label: "Synced",
    classes: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  },
  OUTDATED: {
    label: "Outdated",
    classes: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  },
  CONFLICT: {
    label: "Conflict",
    classes: "bg-red-50 text-red-700 ring-1 ring-red-200",
  },
};

export default function SyncStatusBadge({ status }) {
  const { label, classes } = config[status] || config.SYNCED;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium font-mono tracking-wide ${classes}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === "SYNCED"
            ? "bg-emerald-500"
            : status === "OUTDATED"
              ? "bg-amber-500"
              : "bg-red-500"
        }`}
      />
      {label}
    </span>
  );
}
