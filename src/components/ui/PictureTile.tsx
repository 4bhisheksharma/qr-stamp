import { useEffect, useRef } from 'react'
import { getPainter, type Surface } from '../../core/canvas'
import { CloseIcon, PlusIcon } from './icons'
import styles from './PictureTile.module.css'

const THUMBNAIL = 144

interface PictureTileProps {
  name: string
  label: string
  picture: Surface
  selected: boolean
  onSelect: () => void
  /** Adds a remove button, for the person's own pictures. */
  onRemove?: () => void
}

export function PictureTile({
  name,
  label,
  picture,
  selected,
  onSelect,
  onRemove,
}: PictureTileProps) {
  const thumbnail = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!thumbnail.current) return
    const side = Math.min(picture.width, picture.height)
    const left = (picture.width - side) / 2
    const top = (picture.height - side) / 2
    const painter = getPainter(thumbnail.current)
    painter.drawImage(picture, left, top, side, side, 0, 0, THUMBNAIL, THUMBNAIL)
  }, [picture])

  return (
    <div className={styles.slot}>
      <label className={styles.tile} title={label}>
        <input
          type="radio"
          className="visually-hidden"
          name={name}
          aria-label={label}
          checked={selected}
          onChange={onSelect}
        />
        <canvas ref={thumbnail} width={THUMBNAIL} height={THUMBNAIL} aria-hidden="true" />
      </label>
      {onRemove && (
        <button
          type="button"
          className={styles.remove}
          aria-label={`Remove ${label.toLowerCase()}`}
          title="Remove from this browser"
          onClick={onRemove}
        >
          <CloseIcon />
        </button>
      )}
    </div>
  )
}

export function UploadTile({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className={`${styles.tile} ${styles.upload}`} onClick={onClick}>
      <PlusIcon />
      {label}
    </button>
  )
}
