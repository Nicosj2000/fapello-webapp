import { useState } from 'react'
import SearchBar from './components/SearchBar'
import MediaGrid from './components/MediaGrid'
import TokenDisplay from './components/TokenDisplay'
import { downloadAllAsZip } from './lib/zipDownloader'
import './index.css'

function App() {
  const [mediaItems, setMediaItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [downloadingZip, setDownloadingZip] = useState(false)
  const [currentUrl, setCurrentUrl] = useState('')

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
    setCurrentUrl(url)

    try {
      // 1. Obtener el total de posts
      const countResponse = await fetch('/.netlify/functions/get-media', {
        method: 'POST',
        body: JSON.stringify({ url, type: 'count' })
      })

      const countData = await countResponse.json()

      if (countData.error) throw new Error(countData.error)

      const totalPosts = countData.total || 0

      if (totalPosts === 0) {
        setError("No se encontraron medios. Verifica la URL.")
        setLoading(false)
        return
      }

      // 2. Obtener los primeros 12 medios
      const mediaResponse = await fetch('/.netlify/functions/get-media', {
        method: 'POST',
        body: JSON.stringify({ url, type: 'media', startIndex: 0, count: 12 })
      })

      const mediaData = await mediaResponse.json()

      if (mediaData.data && mediaData.data.length > 0) {
        setMediaItems(mediaData.data)
        setTokens(prev => prev - 1) // Descontar token por búsqueda exitosa
      } else {
        setError("No se pudieron cargar los medios.")
      }

    } catch (err) {
      console.error(err)
      setError(err.message || "Error al cargar medios")
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadAll = async () => {
    if (mediaItems.length === 0) return

    setDownloadingZip(true)
    try {
      const profileName = currentUrl.split('/').filter(Boolean).pop()
      await downloadAllAsZip(mediaItems, profileName)
    } catch (error) {
      setError("Error al crear el archivo ZIP: " + error.message)
    } finally {
      setDownloadingZip(false)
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

        <MediaGrid
          items={mediaItems}
          loading={loading}
          onDownloadAll={handleDownloadAll}
          downloadingZip={downloadingZip}
        />
      </main>
    </div>
  )
}

export default App
