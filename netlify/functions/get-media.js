const axios = require('axios');
const cheerio = require('cheerio');

const HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36"
};

exports.handler = async (event, context) => {
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
            },
            body: ''
        };
    }

    const { url, type = 'count', startIndex = 0, count = 12 } = JSON.parse(event.body || '{}');

    if (!url) {
        return {
            statusCode: 400,
            headers: { 'Access-Control-Allow-Origin': '*' },
            body: JSON.stringify({ error: 'URL required' })
        };
    }

    try {
        // Asegurar que la URL termina en /
        const baseUrl = url.endsWith('/') ? url : url + '/';

        if (type === 'count') {
            // Obtener el número total de posts
            const totalPosts = await getTotalPostCount(baseUrl);
            return {
                statusCode: 200,
                headers: { 'Access-Control-Allow-Origin': '*' },
                body: JSON.stringify({ total: totalPosts })
            };
        } else if (type === 'media') {
            // Obtener medios de posts específicos
            const mediaPromises = [];
            for (let i = startIndex; i < startIndex + count; i++) {
                mediaPromises.push(getMediaFromPost(baseUrl + i + '/'));
            }

            const results = await Promise.all(mediaPromises);
            const validResults = results.filter(r => r.mediaUrl !== null);

            return {
                statusCode: 200,
                headers: { 'Access-Control-Allow-Origin': '*' },
                body: JSON.stringify({ data: validResults })
            };
        }

    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            headers: { 'Access-Control-Allow-Origin': '*' },
            body: JSON.stringify({ error: error.message })
        };
    }
};

async function getTotalPostCount(baseUrl) {
    try {
        const response = await axios.get(baseUrl, { headers: HEADERS });
        const $ = cheerio.load(response.data);

        // Buscar todos los enlaces que coincidan con el patrón baseUrl + número
        let maxNumber = 0;

        $('a').each((i, el) => {
            const href = $(el).attr('href');
            if (href && href.includes(baseUrl)) {
                const parts = href.split('/').filter(Boolean);
                const lastPart = parts[parts.length - 1];
                const num = parseInt(lastPart);
                if (!isNaN(num) && num > maxNumber) {
                    maxNumber = num;
                }
            }
        });

        // Si no encontramos nada en el HTML (porque es dinámico), 
        // intentamos probar URLs hasta encontrar el límite
        if (maxNumber === 0) {
            maxNumber = await findMaxPostByProbing(baseUrl);
        }

        return maxNumber + 1; // +1 porque los índices empiezan en 0
    } catch (error) {
        console.error('Error getting count:', error);
        // Si falla, intentamos probar
        return await findMaxPostByProbing(baseUrl);
    }
}

async function findMaxPostByProbing(baseUrl) {
    // Probar algunos índices comunes para estimar
    const testIndices = [0, 10, 50, 100, 200];
    let maxFound = 0;

    for (const index of testIndices) {
        try {
            const response = await axios.get(baseUrl + index + '/', {
                headers: HEADERS,
                timeout: 3000,
                validateStatus: (status) => status < 500
            });
            if (response.status === 200) {
                maxFound = index;
            }
        } catch (e) {
            // Si falla, asumimos que no existe
            break;
        }
    }

    // Retornar un estimado conservador
    return Math.max(maxFound, 50);
}

async function getMediaFromPost(postUrl) {
    try {
        const response = await axios.get(postUrl, {
            headers: HEADERS,
            timeout: 5000,
            validateStatus: (status) => status < 500
        });

        if (response.status !== 200) {
            return { postUrl, mediaUrl: null, mediaType: null };
        }

        const $ = cheerio.load(response.data);

        // Buscar video o imagen
        let mediaUrl = null;
        let mediaType = null;

        // Intentar encontrar video
        const videoSource = $('video source').attr('src') || $('source[type*="video"]').attr('src');
        if (videoSource) {
            mediaUrl = videoSource;
            mediaType = 'video';
        } else {
            // Buscar imagen principal (no la foto de perfil)
            // La imagen principal suele estar en un contenedor específico
            const mainImage = $('div.flex.justify-between.items-center img').attr('src')
                || $('img[loading="lazy"]').first().attr('src')
                || $('img').not('[alt*="avatar"]').not('[alt*="profile"]').first().attr('src');

            if (mainImage && !mainImage.includes('avatar') && !mainImage.includes('profile')) {
                mediaUrl = mainImage;
                mediaType = 'image';
            }
        }

        return { postUrl, mediaUrl, mediaType };
    } catch (e) {
        console.error(`Error scraping ${postUrl}:`, e.message);
        return { postUrl, mediaUrl: null, mediaType: null, error: e.message };
    }
}
