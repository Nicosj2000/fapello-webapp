const axios = require('axios');

exports.handler = async (event, context) => {
    const { url } = event.queryStringParameters;

    if (!url) {
        return {
            statusCode: 400,
            body: 'URL parameter is required'
        };
    }

    try {
        const response = await axios({
            method: 'get',
            url: url,
            responseType: 'arraybuffer',
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36"
            }
        });

        const contentType = response.headers['content-type'];
        const filename = url.split('/').pop() || 'download';

        return {
            statusCode: 200,
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': `attachment; filename="${filename}"`,
                'Access-Control-Allow-Origin': '*'
            },
            body: Buffer.from(response.data, 'binary').toString('base64'),
            isBase64Encoded: true
        };

    } catch (error) {
        console.error('Proxy error:', error);
        return {
            statusCode: 500,
            body: `Error fetching media: ${error.message}`
        };
    }
};
