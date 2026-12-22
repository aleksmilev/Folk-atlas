import type { EthnoCategoryKey } from './ethnoData'

export type RegionCategoryInput = {
  heading: string
  intro: string
  tags: string[]
  figure?: { src: string; alt: string; caption: string }
  bullets?: Array<{ title: string; text: string }>
  extraParagraph?: string
  funFact: { label: string; text: string }
  sources: Array<{ label: string; url: string }>
}

export type RegionDataset = Record<
  EthnoCategoryKey,
  { html: string; content?: RegionCategoryInput }
>

function renderCategory(c: RegionCategoryInput): { html: string; content: RegionCategoryInput } {
  const tagsHtml = c.tags.map((t) => `<span class="ethno-tag">${t}</span>`).join('')
  const figureHtml = c.figure
    ? `<figure class="ethno-figure"><img src="${c.figure.src}" alt="${c.figure.alt}" loading="eager" decoding="async" fetchpriority="high"><figcaption>${c.figure.caption}</figcaption></figure>`
    : ''
  const bulletsHtml = c.bullets?.length
    ? `<ul>${c.bullets.map((b) => `<li><strong>${b.title}:</strong> ${b.text}</li>`).join('')}</ul>`
    : ''
  const extraHtml = c.extraParagraph ? `<p>${c.extraParagraph}</p>` : ''
  const sourcesHtml = c.sources
    .map(
      (s) =>
        `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label}</a>`,
    )
    .join(', ')

  return {
    content: c,
    html: `
      <div class="ethno-loaded-body">
        <h4>${c.heading}</h4>
        <p>${c.intro}</p>
        <div class="ethno-tags">${tagsHtml}</div>
        ${figureHtml}
        ${bulletsHtml}
        ${extraHtml}
        <div class="ethno-info-box">
          <strong>${c.funFact.label}</strong><br>${c.funFact.text}
        </div>
        <p class="ethno-sources">Източници: ${sourcesHtml}</p>
      </div>
    `,
  }
}

export function buildRegionDataset(
  input: Record<EthnoCategoryKey, RegionCategoryInput>,
): RegionDataset {
  return {
    music: renderCategory(input.music),
    dances: renderCategory(input.dances),
    rituals: renderCategory(input.rituals),
    food: renderCategory(input.food),
    names: renderCategory(input.names),
    costumes: renderCategory(input.costumes),
    crafts: renderCategory(input.crafts),
    dialect: renderCategory(input.dialect),
    legends: renderCategory(input.legends),
  }
}
