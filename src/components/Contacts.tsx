import { brand } from '../config/brand'
import { whatsappChatUrl } from '../utils/whatsapp'

interface ContactsProps {
  /** Dark footer styling vs light order-page panel */
  tone?: 'dark' | 'light'
  showWhatsApp?: boolean
  className?: string
}

export function Contacts({
  tone = 'dark',
  showWhatsApp = true,
  className = '',
}: ContactsProps) {
  const muted = tone === 'dark' ? 'rgba(255,255,255,0.72)' : 'var(--muted)'

  return (
    <div className={`contacts-block ${className}`.trim()}>
      <ul className="contacts-list">
        {brand.contacts.map((person) => (
          <li key={person.phoneE164}>
            <span className="contacts-list__name">{person.name}</span>
            <a
              className="contacts-list__phone"
              href={`tel:+${person.phoneE164}`}
            >
              {person.phoneDisplay}
            </a>
          </li>
        ))}
      </ul>
      {showWhatsApp && (
        <p className="contacts-wa" style={{ color: muted }}>
          WhatsApp orders:{' '}
          <a href={whatsappChatUrl()} target="_blank" rel="noreferrer">
            +91 96507 44197
          </a>
        </p>
      )}
    </div>
  )
}
