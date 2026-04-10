export const FiltersBar = ({ filters, onChange }) => (
  <section className="panel">
    <div className="section-heading">
      <div>
        <p className="eyebrow">Library filters</p>
        <h2>Slice the catalogue</h2>
      </div>
    </div>
    <div className="filters-grid">
      <input
        placeholder="Search title"
        value={filters.search}
        onChange={(event) => onChange("search", event.target.value)}
      />
      <select value={filters.processingState} onChange={(event) => onChange("processingState", event.target.value)}>
        <option value="">All processing states</option>
        <option value="uploaded">Uploaded</option>
        <option value="processing">Processing</option>
        <option value="ready">Ready</option>
      </select>
      <select
        value={filters.sensitivityStatus}
        onChange={(event) => onChange("sensitivityStatus", event.target.value)}
      >
        <option value="">All sensitivity states</option>
        <option value="pending">Pending</option>
        <option value="safe">Safe</option>
        <option value="flagged">Flagged</option>
      </select>
      <input
        placeholder="Category"
        value={filters.category}
        onChange={(event) => onChange("category", event.target.value)}
      />
    </div>
  </section>
);

