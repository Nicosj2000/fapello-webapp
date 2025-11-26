# Fapello Web App

Aplicación web moderna para visualizar y descargar contenido de Fapello, construida con React (Vite) y Netlify Functions.

## Características
- 🎨 **Diseño Premium**: Interfaz oscura con glassmorphism y animaciones.
- 🚀 **Serverless Backend**: Scraping seguro mediante Netlify Functions.
- ⬇️ **Proxy de Descarga**: Descarga archivos evitando bloqueos CORS.
- 🪙 **Sistema de Tokens**: Preparado para integración con Supabase (actualmente en modo Demo).
- 📱 **Responsive**: Funciona en móvil y escritorio.

## Configuración Local

1.  **Instalar dependencias**:
    ```bash
    npm install
    ```

2.  **Variables de Entorno**:
    Crea un archivo `.env` en la raíz (opcional para demo, necesario para producción con Supabase):
    ```env
    VITE_SUPABASE_URL=tu_url_supabase
    VITE_SUPABASE_ANON_KEY=tu_key_supabase
    ```

3.  **Ejecutar**:
    Para probar las funciones serverless localmente, necesitas Netlify CLI:
    ```bash
    npm install -g netlify-cli
    netlify dev
    ```
    Esto iniciará el frontend y el backend en `http://localhost:8888`.

## Despliegue en Netlify

1.  **Crear Repositorio**: Sube este código a un nuevo repositorio en GitHub.
2.  **Netlify**:
    - Inicia sesión en Netlify.
    - Haz clic en "Add new site" -> "Import an existing project".
    - Selecciona tu repositorio de GitHub.
    - Netlify detectará automáticamente la configuración (`npm run build`, directorio `dist`, y funciones en `netlify/functions`).
3.  **Variables**: Si usas Supabase, añade las variables de entorno en "Site settings" -> "Environment variables".
4.  **¡Listo!**: Tu app estará online en minutos.

## Estructura
- `/src`: Código fuente del Frontend (React).
- `/netlify/functions`: 
    - `get-media.js`: Scraper de perfiles y medios.
    - `proxy-media.js`: Proxy para descargas.
    - `user-balance.js`: Gestión de tokens (Mock).
