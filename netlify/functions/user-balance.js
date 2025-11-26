exports.handler = async (event, context) => {
    // Configuración CORS
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    // Aquí iría la lógica real con Supabase
    // const { user } = JSON.parse(event.body);
    // const { data } = await supabase.from('profiles').select('tokens').eq('id', user.id)...

    // Por ahora, devolvemos un saldo mock
    return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ tokens: 10, message: "Saldo demo" })
    };
};
