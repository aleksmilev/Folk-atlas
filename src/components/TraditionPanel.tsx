import { useEffect, useState } from 'react'
import type {
  TraditionOccurrence,
  TraditionSearchResult,
  TraditionVariant,
} from '../data/traditions'

type TraditionPanelProps = {
  tradition: TraditionSearchResult
  selectedRegionId: string
  onSelectRegion: (regionId: string) => void
  onBackToResults: () => void
  onClose: () => void
}

type ComparisonState = {
  selectedRegionId: string
  traditionId: string
  comparisonRegionId: string
  choosingComparison: boolean
}

function RegionInformation({ region }: { region: TraditionOccurrence }) {
  return (
    <div className="tradition-region-information">
      <p className="tradition-variant-caption">
        <strong>Вариант:</strong> {region.variant_label}
      </p>
      <p className="tradition-category">{region.categoryTitle}</p>
      <p>{region.summary}</p>
      {region.dialectWords?.length ? (
        <section className="tradition-dialect-dictionary">
          <h4>Диалектни думи и значения</h4>
          <ul>
            {region.dialectWords.map((word) => (
              <li key={`${word.category}-${word.dialect}-${word.standard}`}>
                <strong>„{word.dialect}“</strong>
                <span> — {word.standard}</span>
                <small>{word.category}</small>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {region.differences.length ? (
        <>
          <h4>Регионални особености</h4>
          <ul>
            {region.differences.map((difference) => (
              <li key={difference}>{difference}</li>
            ))}
          </ul>
        </>
      ) : !region.dialectWords?.length ? (
        <p className="tradition-no-details">В източника няма допълнително описани подробности за този вариант.</p>
      ) : null}
    </div>
  )
}

function RegionOption({
  region,
  color,
  onSelect,
}: {
  region: TraditionOccurrence
  color: string
  onSelect: () => void
}) {
  return (
    <button type="button" className="tradition-result-region" onClick={onSelect}>
      <span className="tradition-color-dot" style={{ backgroundColor: color }} />
      <span>{region.regionName}</span>
      <span className="tradition-result-arrow">→</span>
    </button>
  )
}

function VariantGroup({
  variant,
  onSelectRegion,
}: {
  variant: TraditionVariant
  onSelectRegion: (regionId: string) => void
}) {
  return (
    <section className="tradition-result-variant">
      <button
        type="button"
        className="tradition-variant-pill"
        onClick={() => onSelectRegion(variant.regions[0].regionId)}
      >
        <span className="tradition-color-dot" style={{ backgroundColor: variant.color }} />
        <span>{variant.variant_label}</span>
        <span className="tradition-variant-count">{variant.regions.length}</span>
      </button>
      <div className="tradition-result-regions">
        {variant.regions.map((region) => (
          <RegionOption
            key={region.regionId}
            region={region}
            color={variant.color}
            onSelect={() => onSelectRegion(region.regionId)}
          />
        ))}
      </div>
    </section>
  )
}

function ComparisonCard({
  region,
  color,
}: {
  region: TraditionOccurrence
  color: string
}) {
  return (
    <article className="tradition-comparison-card">
      <h3>
        <span className="tradition-color-dot" style={{ backgroundColor: color }} />
        {region.regionName}
      </h3>
      <RegionInformation region={region} />
    </article>
  )
}

export function TraditionPanel({
  tradition,
  selectedRegionId,
  onSelectRegion,
  onBackToResults,
  onClose,
}: TraditionPanelProps) {
  const [comparisonState, setComparisonState] = useState<ComparisonState | null>(null)
  const isCurrentState =
    comparisonState?.selectedRegionId === selectedRegionId &&
    comparisonState?.traditionId === tradition.id
  const comparisonRegionId = isCurrentState ? comparisonState.comparisonRegionId : ''
  const choosingComparison = isCurrentState && comparisonState.choosingComparison

  const updateComparisonState = (updates: Partial<ComparisonState>) => {
    setComparisonState({
      selectedRegionId,
      traditionId: tradition.id,
      comparisonRegionId,
      choosingComparison,
      ...updates,
    })
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const allRegions = tradition.variants.flatMap((variant) =>
    variant.regions.map((region) => ({ region, color: variant.color })),
  )
  const selected = allRegions.find(({ region }) => region.regionId === selectedRegionId)
  const compared = allRegions.find(({ region }) => region.regionId === comparisonRegionId)

  return (
    <aside
      id="ethno-panel"
      className="is-open tradition-panel"
      aria-label={selected ? `Информация за ${selected.region.regionName}` : `Резултати за ${tradition.name}`}
    >
      <div className="ethno-region-bar">
        {selected && (
          <button
            type="button"
            className="tradition-back-button"
            aria-label="Назад към резултатите"
            title="Назад към резултатите"
            onClick={onBackToResults}
          >
            ←
          </button>
        )}
        <div className="tradition-panel-heading">
          <div className="ethno-region-label">
            {selected ? 'Подробности за областта' : 'Резултати от търсенето'}
          </div>
          <div className="ethno-region-name">
            {selected?.region.regionName ?? tradition.name}
          </div>
        </div>
        <button
          type="button"
          className="ethno-close-btn"
          title="Затвори сравнението"
          aria-label="Затвори сравнението"
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      <div className="tradition-comparison-content">
        {!selected ? (
          <>
            <p className="tradition-intro">
              Намерени са {tradition.regionCount} области. Изберете област, за да разгледате местното описание.
              Несъвпадащите области са оцветени в сиво.
            </p>
            <div className="tradition-results-list" aria-label="Области по вариант">
              {tradition.variants.map((variant) => (
                <VariantGroup
                  key={variant.variant_id}
                  variant={variant}
                  onSelectRegion={onSelectRegion}
                />
              ))}
            </div>
          </>
        ) : (
          <>
            {compared ? (
              <>
                <div className="tradition-detail-actions">
                  <button
                    type="button"
                    className="tradition-compare-action"
                    onClick={() => updateComparisonState({ choosingComparison: true })}
                  >
                    Избери друга област
                  </button>
                  <button
                    type="button"
                    className="tradition-compare-action secondary"
                    onClick={() => updateComparisonState({ comparisonRegionId: '' })}
                  >
                    Към подробностите
                  </button>
                </div>
                <h3 className="tradition-section-title">Сравнение на регионите</h3>
                <p className="tradition-compare-note">
                  {selected.region.variant_id === compared.region.variant_id
                    ? 'Областите са групирани към един вариант; местните описания са показани едно до друго.'
                    : 'Описани са различни варианти; местните им особености са показани едно до друго.'}
                </p>
                <div className="tradition-side-by-side">
                  <ComparisonCard region={selected.region} color={selected.color} />
                  <ComparisonCard region={compared.region} color={compared.color} />
                </div>
              </>
            ) : choosingComparison ? (
              <>
                <button
                  type="button"
                  className="tradition-compare-action secondary"
                  onClick={() => updateComparisonState({ choosingComparison: false })}
                >
                  Отказ
                </button>
                <h3 className="tradition-section-title">Изберете област за сравнение</h3>
                <div className="tradition-compare-picker">
                  {allRegions
                    .filter(({ region }) => region.regionId !== selected.region.regionId)
                    .map(({ region, color }) => (
                      <RegionOption
                        key={region.regionId}
                        region={region}
                        color={color}
                        onSelect={() => {
                          updateComparisonState({
                            comparisonRegionId: region.regionId,
                            choosingComparison: false,
                          })
                        }}
                      />
                    ))}
                </div>
              </>
            ) : (
              <>
                <RegionInformation region={selected.region} />
                {allRegions.length > 1 && (
                  <button
                    type="button"
                    className="tradition-compare-action"
                    onClick={() => updateComparisonState({ choosingComparison: true })}
                  >
                    Сравни с друга намерена област
                  </button>
                )}
              </>
            )}
          </>
        )}
      </div>
    </aside>
  )
}
