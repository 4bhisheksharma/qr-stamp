import { useEffect, useRef } from 'react'
import { getPainter, type Surface } from '../../core/canvas'
import styles from './Cartridge.module.css'

const THUMBNAIL = 144

interface CartridgeProps {
  name: string
  label: string
  picture: Surface
  selected: boolean
  onSelect: () => void
}

/** A picture on a plug-in cartridge. The selected one sits lower in its slot. */
export function Cartridge({ name, label, picture, selected, onSelect }: CartridgeProps) {
  const thumbnail = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!thumbnail.current) return
    const side = Math.min(picture.width, picture.height)
    const left = (picture.width - side) / 2
    const top = (picture.height - side) / 2
    getPainter(thumbnail.current).drawImage(
      picture,
      left,
      top,
      side,
      side,
      0,
      0,
      THUMBNAIL,
      THUMBNAIL,
    )
  }, [picture])

  return (
    <label className={styles.slot}>
      <input
        type="radio"
        className="visually-hidden"
        name={name}
        checked={selected}
        onChange={onSelect}
      />
      <span className={styles.body}>
        <canvas ref={thumbnail} width={THUMBNAIL} height={THUMBNAIL} aria-hidden="true" />
        <span className={styles.label}>{label}</span>
      </span>
    </label>
  )
}

/** The spare slot, shown until someone loads a picture of their own. */
export function EmptySlot({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className={styles.slot} onClick={onClick}>
      <span className={styles.empty}>
        <span className={styles.plus} aria-hidden="true">
          +
        </span>
        Load yours
      </span>
    </button>
  )
}
