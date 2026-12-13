type PictureProps = {
  webpSrcSet: string
  jpgSrc?: string
  jpgSrcSet?: string
  sizes?: string
  alt: string
  width: number
  height: number
  className?: string
  loading?: 'lazy' | 'eager'
  fetchPriority?: 'high' | 'low' | 'auto'
  decoding?: 'async' | 'sync' | 'auto'
}

/** WebP srcset + optional JPG fallback for older browsers. */
export function Picture({
  webpSrcSet,
  jpgSrc,
  jpgSrcSet,
  sizes = '(max-width: 600px) 100vw, 600px',
  alt,
  width,
  height,
  className,
  loading = 'lazy',
  fetchPriority,
  decoding = 'async',
}: PictureProps) {
  const fallback = jpgSrc || webpSrcSet.split(',')[0]?.trim().split(' ')[0] || ''
  return (
    <picture>
      <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
      {jpgSrcSet || jpgSrc ? (
        <source
          type="image/jpeg"
          srcSet={jpgSrcSet || jpgSrc}
          sizes={sizes}
        />
      ) : null}
      <img
        src={fallback}
        alt={alt}
        width={width}
        height={height}
        className={className}
        loading={loading}
        decoding={decoding}
        {...(fetchPriority ? { fetchPriority } : {})}
      />
    </picture>
  )
}

export function productPictureProps(
  img: {
    alt: string
    webp_large: { url: string; w: number; h: number }
    webp_small: { url: string; w: number; h: number }
    jpg_fallback: { url: string; w: number; h: number }
  },
  opts?: { eager?: boolean; sizes?: string },
) {
  return {
    webpSrcSet: `${img.webp_small.url} ${img.webp_small.w}w, ${img.webp_large.url} ${img.webp_large.w}w`,
    jpgSrc: img.jpg_fallback.url,
    jpgSrcSet: `${img.jpg_fallback.url} ${img.jpg_fallback.w}w`,
    sizes: opts?.sizes || '(max-width: 720px) 100vw, 600px',
    alt: img.alt,
    width: img.webp_large.w,
    height: img.webp_large.h,
    loading: (opts?.eager ? 'eager' : 'lazy') as 'lazy' | 'eager',
    fetchPriority: opts?.eager ? ('high' as const) : ('low' as const),
  }
}
