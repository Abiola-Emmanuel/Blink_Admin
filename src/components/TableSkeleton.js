// Grey bars in the shape of a searchable DataTable, shown while its rows load.
const bar = "animate-pulse rounded-full bg-line motion-reduce:animate-none";

export default function TableSkeleton({ title, columns, rows = 5 }) {
  return (
    <section className="min-w-0 rounded-[18px] bg-surface p-5">
      <p role="status" className="sr-only">Loading {title.toLowerCase()}...</p>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        <div className="h-11 w-full animate-pulse rounded-xl bg-line motion-reduce:animate-none desk:w-52" />
      </div>
      <div aria-hidden="true">
        <Row className="max-desk:hidden">
          {columns.map((column) => (
            <span key={column.label} className="flex-1 text-xs font-semibold text-muted">
              {column.label}
            </span>
          ))}
        </Row>
        {Array.from({ length: rows }, (_, row) => (
          <Row key={row}>
            {columns.map((column) => (
              <div key={column.label} className="flex min-h-9 flex-1 items-center justify-between gap-3">
                <span className="text-xs text-muted desk:hidden">{column.label}</span>
                <span className={`h-3.5 w-28 ${bar}`} />
              </div>
            ))}
          </Row>
        ))}
      </div>
    </section>
  );
}

function Row({ className = "", children }) {
  return (
    <div className={`border-b border-line py-3 desk:flex desk:gap-4 desk:px-2 ${className}`}>
      {children}
    </div>
  );
}
