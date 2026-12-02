/** Static search chrome matching demo.html markup; behavior wired in a later commit. */
export function RegionSearchShell() {
  return (
    <div className="search" role="search">
      <div className="searchbox">
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <input
          id="region-search"
          type="text"
          placeholder="Потърси област в България"
          aria-label="Потърси област"
          role="combobox"
          aria-autocomplete="list"
          aria-controls="region-suggestions"
          aria-expanded="false"
          autoComplete="off"
          spellCheck={false}
        />
        <button type="button" className="search-clear" aria-label="Изчисти търсенето" hidden>
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div id="region-suggestions" className="suggestions" role="listbox" hidden />
      <span className="searchstatus" role="status" aria-live="polite" />
    </div>
  )
}
