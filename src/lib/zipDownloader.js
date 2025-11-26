import JSZip from 'jszip'
import { saveAs } from 'file-saver'

export async function downloadAllAsZip(mediaItems, profileName) {
    const zip = new JSZip()
    const folder = zip.folder(profileName || 'fapello_download')

    let downloaded = 0
    const total = mediaItems.length

    for (const item of mediaItems) {
        try {
            // Descargar el archivo a través del proxy
            const response = await fetch(`/.netlify/functions/proxy-media?url=${encodeURIComponent(item.mediaUrl)}`)
            const blob = await response.blob()

            // Extraer nombre de archivo de la URL
            const filename = item.mediaUrl.split('/').pop() || `file_${downloaded}`

            // Añadir al ZIP
            folder.file(filename, blob)
            downloaded++

            // Callback de progreso (opcional)
            if (window.onZipProgress) {
                window.onZipProgress(downloaded, total)
            }
        } catch (error) {
            console.error(`Error downloading ${item.mediaUrl}:`, error)
        }
    }

    // Generar y descargar el ZIP
    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, `${profileName || 'fapello'}_${Date.now()}.zip`)

    return downloaded
}
