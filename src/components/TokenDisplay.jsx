export default function TokenDisplay({ tokens }) {
    return (
        <div className="glass-panel" style={{
            padding: '0.5rem 1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            borderRadius: '50px'
        }}>
            <span style={{ fontSize: '1.2rem' }}>🪙</span>
            <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{tokens}</span>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Tokens</span>
        </div>
    )
}
