import { useState, useEffect } from 'react'
import SpriteCard from './components/SpriteCard'
import { loadInventory, addToInventory, removeFromInventory } from './lib/supabase'
import './App.css'

const FORTNITE_API = 'https://fortnite-api.com/v2/cosmetics/br?language=en'

export default function App() {
  const [allSprites, setAllSprites] = useState([])
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('collect')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch(FORTNITE_API)
      .then(r => r.json())
      .then(json => {
        const sprites = (json.data || []).filter(item =>
          item.name?.toLowerCase().includes('sprite')
        )
        setAllSprites(sprites)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadInventory().then(setInventory)
  }, [])

  const collectedIds = new Set(inventory.map(s => s.id))

  const uncollected = allSprites.filter(
    s => !collectedIds.has(s.id) && s.name?.toLowerCase().includes(search.toLowerCase())
  )

  const collectedFiltered = inventory.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase())
  )

  async function handleToggle(sprite) {
    if (collectedIds.has(sprite.id)) {
      await removeFromInventory(sprite.id)
      setInventory(prev => prev.filter(s => s.id !== sprite.id))
    } else {
      const item = await addToInventory(sprite)
      setInventory(prev => [...prev, item])
    }
  }

  const total = allSprites.length
  const collected = inventory.length
  const pct = total > 0 ? Math.round((collected / total) * 100) : 0

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <h1 className="app-title">
            <span className="title-sprite">✦</span> Sprite Tracker
          </h1>
          <div className="progress-block">
            <div className="progress-label">
              {collected} / {total} collected &mdash; {pct}%
            </div>
            <div className="progress-bar-track">
              <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </header>

      <div className="controls">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'collect' ? 'active' : ''}`}
            onClick={() => setActiveTab('collect')}
          >
            To Collect
            <span className="tab-count">{allSprites.filter(s => !collectedIds.has(s.id)).length}</span>
          </button>
          <button
            className={`tab ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveTab('inventory')}
          >
            My Inventory
            <span className="tab-count">{inventory.length}</span>
          </button>
        </div>
        <input
          className="search-input"
          type="text"
          placeholder="Search sprites…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <main className="grid-area">
        {loading && (
          <div className="state-msg">Loading sprites…</div>
        )}

        {!loading && activeTab === 'collect' && (
          uncollected.length === 0
            ? <div className="state-msg">
                {search ? 'No sprites match your search.' : 'You collected them all! 🎉'}
              </div>
            : <div className="sprite-grid">
                {uncollected.map(sprite => (
                  <SpriteCard
                    key={sprite.id}
                    sprite={sprite}
                    collected={false}
                    onToggle={handleToggle}
                  />
                ))}
              </div>
        )}

        {!loading && activeTab === 'inventory' && (
          collectedFiltered.length === 0
            ? <div className="state-msg">
                {search ? 'No sprites match your search.' : 'Nothing collected yet — click a sprite to add it.'}
              </div>
            : <div className="sprite-grid">
                {collectedFiltered.map(sprite => (
                  <SpriteCard
                    key={sprite.id}
                    sprite={sprite}
                    collected={true}
                    onToggle={handleToggle}
                  />
                ))}
              </div>
        )}
      </main>
    </div>
  )
}
