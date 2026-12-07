import { useState } from 'react'
import { cx } from '../../lib/cx'
import styles from './ProductImage.module.css'

interface Props {
  src: string
  /** Empty alt marks the image as decorative; its placeholder is then a blank box. */
  alt: string
  className?: string
}

/** Shows a neutral placeholder until the real asset exists. Give it `key={src}` to retry on change. */
export function ProductImage({ src, alt, className }: Props) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return alt ? (
      <div className={cx(styles.placeholder, className)} role="img" aria-label={alt}>
        <span aria-hidden="true">{alt}</span>
      </div>
    ) : (
      <div className={cx(styles.placeholder, className)} aria-hidden="true" />
    )
  }

  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />
}
