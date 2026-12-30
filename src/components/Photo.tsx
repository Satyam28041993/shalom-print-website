/** A photo from /img, saved as `<name>-1200.webp`, `-600.webp` and `-1200.jpg`. */
export function Photo({
  name,
  alt,
  sizes,
  eager = false,
  width = 1200,
  height = 900,
}: {
  name: string
  alt: string
  sizes: string
  eager?: boolean
  width?: number
  height?: number
}) {
  return (
    <picture>
      <source
        type="image/webp"
        srcSet={`/img/${name}-600.webp 600w, /img/${name}-1200.webp 1200w`}
        sizes={sizes}
      />
      <img
        src={`/img/${name}-1200.jpg`}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </picture>
  )
}
