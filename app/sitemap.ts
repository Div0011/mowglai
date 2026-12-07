import { MetadataRoute } from 'next'
import { allTemplates } from '@/data/templates'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = 'https://mowglai.com'
    const now = new Date()

    const staticRoutes: MetadataRoute.Sitemap = [
        { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
        { url: `${baseUrl}/automation/`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
        { url: `${baseUrl}/automation/cashflow/`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
        { url: `${baseUrl}/ai-onboard/`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
        { url: `${baseUrl}/ai-analyze/`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
        { url: `${baseUrl}/services/`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
        { url: `${baseUrl}/templates/`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
        { url: `${baseUrl}/explore/`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
        { url: `${baseUrl}/catalogue/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/audit/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/investment/`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
        // Geographic SEO / GEO City Hubs
        { url: `${baseUrl}/best-web-services-delhi-ncr/`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
        { url: `${baseUrl}/best-web-services-noida/`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
        { url: `${baseUrl}/best-web-services-kanpur/`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
        { url: `${baseUrl}/best-web-services-bangalore/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/best-web-services-chennai/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/best-web-services-lucknow/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/best-web-services-pune/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        // Service Detail Pages
        { url: `${baseUrl}/services/intelligent-systems/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/services/web-design/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/services/web-development/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/services/ecommerce/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/services/website-redesign/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/services/database-solutions/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/services/digital-strategy/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        // Pillar SEO Pages
        { url: `${baseUrl}/saas-mvp-development/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/nextjs-development-agency/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        { url: `${baseUrl}/web-development-agency-india/`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
        // Brand & Conversion Pages
        { url: `${baseUrl}/about/`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
        { url: `${baseUrl}/our-dna/`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
        { url: `${baseUrl}/contact/`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
        { url: `${baseUrl}/start-project/`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
        { url: `${baseUrl}/custom-request/`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
        { url: `${baseUrl}/privacy/`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
        { url: `${baseUrl}/terms/`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    ]

    const templateRoutes: MetadataRoute.Sitemap = []
    Object.values(allTemplates).flat().forEach((template) => {
        templateRoutes.push({
            url: `${baseUrl}/explore/${template.id}/`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.8,
        })
    })

    return [...staticRoutes, ...templateRoutes]
}
