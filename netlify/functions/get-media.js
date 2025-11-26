const axios = require('axios');
const cheerio = require('cheerio');

const HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36"
};

exports.handler = async (event, context) => {
    // Permitir CORS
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

    const { url, type = 'list', ids } = JSON.parse(event.body || '{}');

    if (!url && !ids) {
        return {
            statusCode: 400,
            body: JSON.stringify({ error: 'URL or IDs required' })
        };
    }

    try {
        if (type === 'list') {
            // Modo Lista: Obtener IDs de posts desde el perfil
            // Ejemplo URL: https://fapello.com/username/
            const response = await axios.get(url, { headers: HEADERS });
            const $ = cheerio.load(response.data);
            const links = [];

            // Buscar enlaces a posts. El patrón suele ser href="https://fapello.com/username/123/"
            // Ajustar selector según el HTML real (basado en el script python, busca 'a' con href que coincida)
            // En el script python: all_href_links = soup.find_all('a', href = re_compile(url))
            // Aquí simplificamos buscando enlaces que contengan la base de la URL y terminen en número

            $('a').each((i, el) => {
                const href = $(el).attr('href');
                if (href && href.includes(url)) {
                    // Limpiar y validar si es un post (termina en número)
                    const parts = href.split('/').filter(Boolean);
                    const lastPart = parts[parts.length - 1];
                    if (!isNaN(lastPart)) {
                        links.push({
                            id: lastPart,
                            url: href,
                            thumbnail: $(el).find('img').attr('src') // Intentar capturar thumbnail si existe dentro del <a>
                        });
                    }
                }
            });

            // Eliminar duplicados
            const uniqueLinks = Array.from(new Set(links.map(l => l.id)))
                .map(id => links.find(l => l.id === id));

            return {
                statusCode: 200,
                headers: { 'Access-Control-Allow-Origin': '*' },
                body: JSON.stringify({ data: uniqueLinks })
            };

        } else if (type === 'details') {
            // Modo Detalles: Obtener media directo de una lista de URLs de posts
            // ids es un array de URLs de posts: ["https://fapello.com/user/1/", ...]

            const mediaPromises = ids.map(async (postUrl) => {
                try {
                    const response = await axios.get(postUrl, { headers: HEADERS });
                    const $ = cheerio.load(response.data);

                    // Buscar video o imagen
                    // Python: file_element = soup.find("div", class_="flex justify-between items-center")
                    // if 'type="video/mp4' ...

                    const fileDiv = $('div.flex.justify-between.items-center');
                    let mediaUrl = null;
                    let mediaType = null;

                    const videoSource = fileDiv.find('source').attr('src');
                    const imageSource = fileDiv.find('img').attr('src');

                    if (videoSource) {
                        mediaUrl = videoSource;
                        mediaType = 'video';
                    } else if (imageSource) {
                        mediaUrl = imageSource;
                        mediaType = 'image';
                    }

                    return { postUrl, mediaUrl, mediaType };
                } catch (e) {
                    console.error(`Error scraping ${postUrl}:`, e.message);
                    return { postUrl, error: e.message };
                }
            });

            const results = await Promise.all(mediaPromises);

            return {
                statusCode: 200,
                headers: { 'Access-Control-Allow-Origin': '*' },
                body: JSON.stringify({ data: results })
            };
        }

    } catch (error) {
        return {
            statusCode: 500,
            headers: { 'Access-Control-Allow-Origin': '*' },
            body: JSON.stringify({ error: error.message })
        };
    }
};
