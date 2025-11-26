const axios = require('axios');
const cheerio = require('cheerio');

const HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.5",
    "Referer": "https://fapello.com/"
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
        const baseUrl = url.endsWith('/') ? url : url + '/';

        if (type === 'count') {
            const totalPosts = await getTotalPostCount(baseUrl);
            return {
                statusCode: 200,
                headers: { 'Access-Control-Allow-Origin': '*' },
                body: JSON.stringify({ total: totalPosts })
            };
        } else if (type === 'media') {
            const mediaPromises = [];
            for (let i = startIndex; i < startIndex + count; i++) {
                mediaPromises.push(getMediaFromPost(baseUrl, i));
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

// Replicando exactamente get_Fapello_files_number del script Python
async function getTotalPostCount(baseUrl) {
    try {
        const response = await axios.get(baseUrl, { headers: HEADERS, timeout: 10000 });
        const $ = cheerio.load(response.data);

        // Python: all_href_links = soup.find_all('a', href = re_compile(url))
        let maxNumber = 0;

        $('a').each((i, el) => {
            const href = $(el).attr('href');
            if (href && href.includes(baseUrl)) {
                const linkHrefStripped = href.replace(/\/$/, ''); // rstrip('/')
                const linkHrefNumeric = linkHrefStripped.split('/').pop();
                if (/^\d+$/.test(linkHrefNumeric)) {
                    const num = parseInt(linkHrefNumeric);
                    if (num > maxNumber) {
                        maxNumber = num;
                    }
                }
            }
        });

        return maxNumber > 0 ? maxNumber + 1 : 0;
    } catch (error) {
        console.error('Error getting count:', error.message);
        return 0;
    }
}

// Replicando exactamente get_Fapello_file_url del script Python
async function getMediaFromPost(baseUrl, index) {
    const postUrl = baseUrl + index + '/';

    try {
        const response = await axios.get(postUrl, {
            headers: HEADERS,
            timeout: 10000,
            validateStatus: (status) => status < 500
        });

        if (response.status !== 200) {
            return { postUrl, mediaUrl: null, mediaType: null };
        }

        const $ = cheerio.load(response.data);

        // Python: file_element = soup.find("div", class_="flex justify-between items-center")
        const fileElement = $('div.flex.justify-between.items-center');

        if (fileElement.length === 0) {
            return { postUrl, mediaUrl: null, mediaType: null };
        }

        const fileElementHtml = fileElement.html();

        // Python: if 'type="video/mp4' in str(file_element):
        if (fileElementHtml && fileElementHtml.includes('type="video/mp4')) {
            const videoUrl = fileElement.find('source').attr('src');
            if (videoUrl) {
                return { postUrl, mediaUrl: videoUrl, mediaType: 'video' };
            }
        } else {
            // Python: file_url = file_element.find("img").get("src")
            const imageUrl = fileElement.find('img').attr('src');
            if (imageUrl) {
                // Verificar que la URL contenga el nombre del modelo (para evitar fotos de perfil)
                const modelName = baseUrl.split('/').filter(Boolean).pop();
                if (imageUrl.includes(modelName)) {
                    return { postUrl, mediaUrl: imageUrl, mediaType: 'image' };
                }
            }
        }

        return { postUrl, mediaUrl: null, mediaType: null };
    } catch (e) {
        console.error(`Error scraping ${postUrl}:`, e.message);
        return { postUrl, mediaUrl: null, mediaType: null };
    }
}
