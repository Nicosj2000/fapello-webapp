import { useState } from 'react'

export default function SearchBar({ onSearch, loading }) {
    const [url, setUrl] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        if (url.trim()) {
            onSearch(url)
        }
    }

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '1rem', flexDirection: 'column', maxWidth: '600px', margin: '0 auto' }}>
            <p style={{ margin: 0, textAlign: 'left', color: 'var(--text-muted)' }}>Introduce la URL del perfil (ej: https://fapello.com/username/)</p>
            <div style={{ display: 'flex', gap: '1rem' }}>
                <input
                    type="text"
                    placeholder="https://fapello.com/..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    disabled={loading}
                />
                <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Cargando...' : 'Buscar'}
                </button>
            </div>
        </form>
    )
}
