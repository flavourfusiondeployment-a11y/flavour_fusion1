import type { ImgHTMLAttributes } from 'react'
import { photoSrc, photoSrcSet, type Photo } from '../data/images'

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  photo: Photo
  /** Fallback width used for `src`; srcset covers the rest. */
  width?: number
  sizes?: string
  eager?: boolean
}

export function Img({ photo, width = 1200, sizes = '100vw', eager = false, className = '', ...rest }: Props) {
  return (
    <img
      src={photoSrc(photo, width)}
      srcSet={photoSrcSet(photo)}
      sizes={sizes}
      alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
      {...rest}
    />
  )
}
