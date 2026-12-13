import { useLocation } from 'react-router-dom'
import { brand } from '../config/brand'
import { whatsappChatUrl } from '../utils/whatsapp'

/** Hide FAB on product / sub-category pages that already have a sticky WA bar. */
function hasStickyProductBar(pathname: string) {
  if (pathname.startsWith('/products/stickers-labels/')) return true
  if (
    pathname.startsWith('/products/') &&
    !pathname.startsWith('/products/category/') &&
    pathname !== '/products' &&
    pathname !== '/products/stickers-labels'
  ) {
    return true
  }
  return false
}

export function StickyWhatsApp() {
  const { pathname } = useLocation()
  if (hasStickyProductBar(pathname)) return null

  return (
    <a
      className="sticky-wa"
      href={whatsappChatUrl(
        `Hi ${brand.name}! I need print help in ${brand.city}.`,
      )}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path d="M20.5 3.5A11 11 0 0 0 3.4 17.7L2 22l4.4-1.3A11 11 0 1 0 20.5 3.5Zm-8.5 17a9.1 9.1 0 0 1-4.6-1.3l-.3-.2-2.6.8.8-2.5-.2-.3a9.1 9.1 0 1 1 6.9 3.5Zm5-6.8c-.3-.1-1.6-.8-1.9-.9-.3-.1-.4-.1-.6.1-.2.3-.7.9-.8 1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.5-.8-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.1c-.2-.5-.5-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.8 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.6-.7 1.9-1.3.2-.6.2-1.2.1-1.3-.1-.2-.3-.2-.6-.3Z" />
      </svg>
      <span className="sticky-wa__label">WhatsApp</span>
    </a>
  )
}
