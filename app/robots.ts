import { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: [
                    '/api/',
                    '/_next/',
                    '/private/',
                    '/offline/',
                ],
            },
            {
                userAgent: [
                    // Traditional Search Engines
                    'Googlebot',
                    'GoogleOther',
                    'Bingbot',
                    'Applebot',
                    'DuckDuckBot',
                    // OpenAI / ChatGPT Search & Training
                    'GPTBot',
                    'OAI-SearchBot',
                    'ChatGPT-User',
                    // Anthropic / Claude Search & Training
                    'ClaudeBot',
                    'Claude-SearchBot',
                    'Claude-Web',
                    'anthropic-ai',
                    // Perplexity Answer Engine
                    'PerplexityBot',
                    'Perplexity-User',
                    // Google Gemini / AI Overviews
                    'Google-Extended',
                    // Apple Intelligence & Meta AI & Others
                    'Applebot-Extended',
                    'Meta-ExternalAgent',
                    'FacebookBot',
                    'DuckAssistBot',
                    'Amazonbot',
                    'YouBot',
                    'cohere-ai',
                    'CCBot',
                ],
                allow: [
                    '/',
                    '/llms.txt',
                    '/llms-full.txt',
                    '/openapi.json',
                    '/mcp.json',
                    '/.well-known/ai-plugin.json',
                ],
                disallow: [
                    '/api/',
                    '/_next/',
                    '/private/',
                    '/offline/',
                ],
            },
            {
                userAgent: 'Googlebot-Image',
                allow: '/',
            },
        ],
        sitemap: 'https://mowglai.com/sitemap.xml',
        host: 'https://mowglai.com',
    }
}
