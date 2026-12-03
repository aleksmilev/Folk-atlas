import { useEffect, useState, type TransitionEvent } from 'react'

type EthnoPanelProps = {
  open: boolean
  regionName?: string
}

export function EthnoPanel({ open, regionName }: EthnoPanelProps) {
  const [rendered, setRendered] = useState(open)
  const [visible, setVisible] = useState(open)

  useEffect(() => {
    if (open) {
      setRendered(true)
      const id = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true))
      })
      return () => cancelAnimationFrame(id)
    }
    setVisible(false)
  }, [open])

  const onTransitionEnd = (e: TransitionEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return
    if (e.propertyName !== 'opacity') return
    if (!open) setRendered(false)
  }

  if (!rendered) return null

  return (
    <aside
      id="ethno-panel"
      className={visible ? 'is-open' : undefined}
      aria-hidden={!visible}
      aria-label={regionName ? `Информация за ${regionName}` : 'Информация за област'}
      onTransitionEnd={onTransitionEnd}
    />
  )
}
