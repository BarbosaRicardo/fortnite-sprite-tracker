export default function SpriteCard({ sprite, collected, onToggle }) {
  const icon   = sprite.icon_url || sprite.images?.icon
  const name   = sprite.name
  const rarity = sprite.rarity?.displayValue ?? sprite.rarity ?? ''
  const type   = sprite.type?.displayValue   ?? sprite.type   ?? ''

  return (
    <div
      className={`sprite-card ${collected ? 'collected' : ''} rarity-${rarity.toLowerCase().replace(/\s/g, '-')}`}
      onClick={() => onToggle(sprite)}
    >
      <div className="sprite-img-wrap">
        {icon
          ? <img src={icon} alt={name} loading="lazy" />
          : <div className="sprite-placeholder">✦</div>
        }
        <div className="sprite-check">{collected ? '✓' : ''}</div>
      </div>
      <div className="sprite-info">
        <span className="sprite-name">{name}</span>
        <div className="sprite-tags">
          {rarity && <span className={`tag rarity-tag rarity-${rarity.toLowerCase().replace(/\s/g, '-')}`}>{rarity}</span>}
          {type   && <span className="tag type-tag">{type}</span>}
        </div>
      </div>
    </div>
  )
}
