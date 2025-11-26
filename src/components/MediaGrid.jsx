export default function MediaGrid({ items, loading, onDownloadAll, downloadingZip }) {
    if (loading && items.length === 0) {
        return <div style={{ padding: '2rem' }}>Iniciando motores de búsqueda...</div>
    }

    if (items.length === 0 && !loading) {
        return null
    }

    return (
        <>
            {items.length > 0 && (
                <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
                    <button
                        onClick={onDownloadAll}
                        disabled={downloadingZip}
                        className="btn-primary"
                        style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}
                    >
                        {downloadingZip ? '📦 Creando ZIP...' : '⬇️ Descargar Todo (ZIP)'}
                    </button>
                </div>
            )}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: '1.5rem',
                padding: '1rem 0'
            }}>
                {items.map((item, index) => (
                    <div key={index} className="glass-panel" style={{ overflow: 'hidden', padding: 0, position: 'relative' }}>
                        {item.mediaType === 'video' ? (
                            <video
                                src={item.mediaUrl}
                                controls
                                style={{ width: '100%', height: '300px', objectFit: 'cover' }}
                                poster={item.thumbnail}
                            />
                        ) : (
                            <img
                                src={item.mediaUrl}
                                alt="Content"
                                style={{ width: '100%', height: '300px', objectFit: 'cover' }}
                                loading="lazy"
                            />
                        )}
                        <div style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
                            padding: '1rem',
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: '0.5rem'
                        }}>
                            <a
                                href={`/.netlify/functions/proxy-media?url=${encodeURIComponent(item.mediaUrl)}`}
                                download
                                className="btn-primary"
                                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                            >
                                <span>⬇</span> Descargar
                            </a>
                            <a
                                href={item.mediaUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary"
                                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', textDecoration: 'none', background: 'rgba(255,255,255,0.1)' }}
                            >
                                Abrir ↗
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        </>
    )
}
