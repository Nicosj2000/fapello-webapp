import { useState } from 'react'
import SearchBar from './components/SearchBar'
import MediaGrid from './components/MediaGrid'
import TokenDisplay from './components/TokenDisplay'
import './index.css'

function App() {
  const [mediaItems, setMediaItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Mock tokens for now until Supabase is fully connected
  const [tokens, setTokens] = useState(10)

  const handleSearch = async (url) => {
    if (tokens <= 0) {
      setError("No tienes suficientes tokens. Recarga para continuar.")
      return
    }

    setLoading(true)
    setError(null)
    setMediaItems([])

    try {
      // 1. Obtener lista de IDs del perfil
      const response = await fetch('/.netlify/functions/get-media', {
        method: 'POST',
        body: JSON.stringify({ url, type: 'list' })
      })

      const data = await response.json()

      if (data.error) throw new Error(data.error)

      const postLinks = data.data || []

      if (postLinks.length === 0) {
        setError("No se encontraron medios. Verifica la URL.")
        setLoading(false)
        return
      }

      // 2. Obtener detalles (media real) para los primeros 10 posts (demo)
      // En producción, esto se haría con paginación o "Load More"
      const idsToFetch = postLinks.slice(0, 12).map(p => p.url)

      const detailsResponse = await fetch('/.netlify/functions/get-media', {
        method: 'POST',
        body: JSON.stringify({ type: 'details', ids: idsToFetch })
      })

      const detailsData = await detailsResponse.json()

      if (detailsData.data) {
        setMediaItems(detailsData.data)
        setTokens(prev => prev - 1) // Descontar token por búsqueda exitosa
      }

    } catch (err) {
      console.error(err)
      setError(err.message || "Error al cargar medios")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-container">
      <header style={{ padding: '2rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '2.5rem', background: 'linear-gradient(to right, #fff, #9ca3af)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Fapello<span style={{ color: 'var(--primary)' }}>.Viewer</span>
        </h1>
        <TokenDisplay tokens={tokens} />
      </header>

      <main>
        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <SearchBar onSearch={handleSearch} loading={loading} />
          {error && <p style={{ color: '#ef4444', marginTop: '1rem' }}>{error}</p>}
        </div>

        <MediaGrid items={mediaItems} loading={loading} />
      </main>
    </div>
  )
}

export default App
