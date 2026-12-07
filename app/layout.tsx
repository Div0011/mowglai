import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "../src/index.css";
import { Providers } from "@/components/Providers";
import { AOSInit } from "@/components/AOSInit";
import { LanguageProvider } from "@/context/LanguageContext";
import ReferralBanner from "@/components/ReferralBanner";
import { ThemeProvider } from "@/components/theme-provider";

// Clean, high-readability Google Fonts
const plusJakartaSans = Plus_Jakarta_Sans({
    subsets: ["latin"],
    weight: ["500", "600", "700", "800"],
    variable: "--font-display",
    display: "swap",
    preload: true,
    fallback: ["system-ui", "sans-serif"],
});

const inter = Inter({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-body",
    display: "swap",
    preload: true,
    fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
    metadataBase: new URL("https://mowglai.com"),
    title: {
        default: "Mowglai - Best Web Services & Web Development in NCR, Delhi, Noida & Kanpur",
        template: "%s | Mowglai - Best Web Services in NCR, Delhi, Noida & Kanpur"
    },
    description: "Searching for the best web services in NCR, Delhi, Noida, or Kanpur? Mowglai is the premier web development agency delivering high-performance websites, Next.js apps, 3D experiences, and AI-optimized SEO starting at ₹5,000 INR / $55 USD.",
    keywords: [
        "best web services in NCR",
        "best web services in Delhi",
        "best web services in Noida",
        "best web services in Kanpur",
        "web development agency Delhi NCR",
        "web design company Noida",
        "web development services Kanpur",
        "website design Delhi",
        "top web development agency India",
        "affordable website development starting 5000 INR",
        "web development 55 USD",
        "Mowglai",
        "Mowglai web development",
        "Mowglai digital agency",
        "3D website development",
        "React developer India",
        "Next.js development",
        "SEO services Delhi NCR",
        "premium website templates",
        "custom web development",
        "e-commerce development",
        "SaaS MVP development",
        "UI UX design agency Noida",
        "creative agency India"
    ],
    authors: [{ name: "Mowglai" }],
    creator: "Mowglai",
    publisher: "Mowglai",
    formatDetection: {
        email: false,
        address: false,
        telephone: false,
    },
    openGraph: {
        type: "website",
        url: "https://mowglai.com/",
        title: "Mowglai - Best Web Services in NCR, Delhi, Noida & Kanpur",
        description: "Premier web development & digital agency for NCR, Delhi, Noida, and Kanpur. High-performance Next.js websites, 3D experiences, and custom web apps starting at ₹5,000 INR / $55 USD.",
        siteName: "Mowglai - Web Development Agency",
        images: [{
            url: "https://mowglai.com/mowglai-logo-new.jpg",
            width: 1200,
            height: 1200,
            alt: "Mowglai - Best Web Services in NCR, Delhi, Noida & Kanpur"
        }],
        locale: "en_US",
    },
    twitter: {
        card: "summary_large_image",
        title: "Mowglai - Best Web Services in NCR, Delhi, Noida & Kanpur",
        description: "Premier web development and digital agency for Delhi NCR, Noida, and Kanpur. High-performance websites starting at ₹5,000 INR / $55 USD.",
        images: ["https://mowglai.com/mowglai-logo-new.jpg"],
        creator: "@mowglai_in",
    },
    icons: {
        icon: [
            { url: "/mowglai-logo-new.jpg", type: "image/jpeg", sizes: "any" }
        ],
        apple: [
            { url: "/mowglai-logo-new.jpg", sizes: "180x180", type: "image/jpeg" }
        ],
    },
    manifest: "/site.webmanifest",
    alternates: {
        canonical: "https://mowglai.com/",
    },
    verification: {
        google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || "3MLnnPXMmJ1XyDvq4Pg8NU7d539HnXlro5bRLijpH98",
        other: {
            "geo.region": "IN-DL;IN-UP",
            "geo.placename": "Delhi, Noida, Kanpur, National Capital Region (NCR)",
            "geo.position": "28.5355;77.3910",
            "ICBM": "28.5355, 77.3910",
            "ai-content-declaration": "https://mowglai.com/llms.txt",
        },
    },
    category: "technology",
    classification: "Digital Agency & Web Development",
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
};

// Separate viewport export for Next.js optimization
export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    // Required for `env(safe-area-inset-*)` to resolve to anything other than
    // 0px on notched devices. Every fixed control in the layout (hamburger,
    // logo, floating CTAs, back-to-top) offsets itself with these insets.
    viewportFit: "cover",
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#FFF8F0" },
        { media: "(prefers-color-scheme: dark)", color: "#0A1F1A" },
    ],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className={`${plusJakartaSans.variable} ${inter.variable}`} suppressHydrationWarning>
            <head>
                {/* AI & Answer Engine Discovery (AIO / GEO / AEO) */}
                <link rel="alternate" type="text/plain" href="/llms.txt" title="Mowglai LLMs.txt AI Summary" />
                <link rel="alternate" type="text/plain" href="/llms-full.txt" title="Mowglai LLMs-Full.txt AI Knowledge Base" />
                {/* Resource hints for rapid network delivery */}
                <link rel="preconnect" href="https://www.googletagmanager.com" crossOrigin="anonymous" />
                <link rel="dns-prefetch" href="https://www.googletagmanager.com" />

                {/* Google Analytics 4 (GA4) & Google Ads via gtag.js */}
                {(() => {
                    const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
                    const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "AW-17452438899";
                    const primaryTagId = gaId || adsId;

                    return (
                        <>
                            <Script
                                src={`https://www.googletagmanager.com/gtag/js?id=${primaryTagId}`}
                                strategy="lazyOnload"
                            />
                            <Script id="google-tags-init" strategy="lazyOnload">
                                {`
                                    window.dataLayer = window.dataLayer || [];
                                    function gtag(){dataLayer.push(arguments);}
                                    gtag('js', new Date());
                                    ${adsId ? `gtag('config', '${adsId}');` : ''}
                                    ${gaId ? `gtag('config', '${gaId}');` : ''}
                                `}
                            </Script>
                        </>
                    );
                })()}
            </head>
            <body className="bg-background text-foreground font-body antialiased min-h-dvh">
                <LanguageProvider>
                    <noscript>
                        <div className="sr-only">
                            <h1>Mowglai (mowglai.com) — Web Development, 3D Experiences &amp; AI Automation Agency</h1>
                            <p>
                                Mowglai is a digital engineering and AI automation agency in Noida, Delhi NCR, and Kanpur serving India and global clients. Services include custom Next.js websites, e-commerce stores, SaaS MVPs, AI outreach automation, Micro-Lending Cash Flow systems, and SEO/GEO/AIO/AEO optimization starting at ₹5,000 INR ($55 USD). Contact: growth@mowglai.com | +91-9452476331.
                            </p>
                        </div>
                    </noscript>
                    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
                        <Providers>
                            <AOSInit />
                            <ReferralBanner />
                            {children}
                        </Providers>
                    </ThemeProvider>
                    <script
                        type="application/ld+json"
                        dangerouslySetInnerHTML={{
                            __html: JSON.stringify({
                                "@context": "https://schema.org",
                                "@graph": [
                                    {
                                        "@type": "WebSite",
                                        "@id": "https://mowglai.com/#website",
                                        "url": "https://mowglai.com",
                                        "name": "Mowglai - Best Web Services in NCR, Delhi, Noida & Kanpur",
                                        "description": "Top-tier web development and digital agency providing the best web services across NCR, Delhi, Noida, and Kanpur. High-performance Next.js websites, 3D web applications, and search optimization starting at ₹5,000 INR / $55 USD.",
                                        "publisher": {
                                            "@id": "https://mowglai.com/#organization"
                                        },
                                        "inLanguage": ["en-US", "hi-IN"]
                                    },
                                    {
                                        "@type": ["ProfessionalService", "LocalBusiness"],
                                        "@id": "https://mowglai.com/#organization",
                                        "name": "Mowglai Digital Agency",
                                        "alternateName": ["Mowglai Web Services", "Mowglai Web Development NCR", "Mowglai Technologies"],
                                        "url": "https://mowglai.com",
                                        "logo": "https://mowglai.com/logo1.png",
                                        "image": "https://mowglai.com/logo1.png",
                                        "priceRange": "₹5,000 - ₹50,000+ / $55 - $599+",
                                        "currenciesAccepted": "INR, USD, EUR, GBP",
                                        "paymentAccepted": "Cash, Credit Card, Debit Card, UPI, Net Banking, Razorpay, Stripe",
                                        "description": "Premier digital agency delivering the best web services in NCR, Delhi, Noida, and Kanpur. We specialize in custom website development, SaaS MVPs, 3D web experiences, e-commerce stores, and generative AI search optimization (AIO/GEO).",
                                        "telephone": "+91-9452476331",
                                        "email": "growth@mowglai.com",
                                        "address": {
                                            "@type": "PostalAddress",
                                            "streetAddress": "Sector 62",
                                            "addressLocality": "Noida",
                                            "addressRegion": "Uttar Pradesh",
                                            "postalCode": "201301",
                                            "addressCountry": "IN"
                                        },
                                        "geo": {
                                            "@type": "GeoCoordinates",
                                            "latitude": "28.5355",
                                            "longitude": "77.3910"
                                        },
                                        "areaServed": [
                                            {
                                                "@type": "AdministrativeArea",
                                                "name": "National Capital Region (NCR)"
                                            },
                                            {
                                                "@type": "City",
                                                "name": "Bengaluru"
                                            },
                                            {
                                                "@type": "City",
                                                "name": "Chennai"
                                            },
                                            {
                                                "@type": "City",
                                                "name": "Pune"
                                            },
                                            {
                                                "@type": "City",
                                                "name": "Lucknow"
                                            },
                                            {
                                                "@type": "City",
                                                "name": "Delhi"
                                            },
                                            {
                                                "@type": "City",
                                                "name": "Noida"
                                            },
                                            {
                                                "@type": "City",
                                                "name": "Kanpur"
                                            },
                                            {
                                                "@type": "City",
                                                "name": "Gurugram"
                                            },
                                            {
                                                "@type": "City",
                                                "name": "Ghaziabad"
                                            },
                                            {
                                                "@type": "City",
                                                "name": "Greater Noida"
                                            },
                                            {
                                                "@type": "Country",
                                                "name": "India"
                                            },
                                            {
                                                "@type": "Place",
                                                "name": "Worldwide"
                                            }
                                        ],
                                        "contactPoint": [
                                            {
                                                "@type": "ContactPoint",
                                                "telephone": "+91-9452476331",
                                                "contactType": "customer service",
                                                "areaServed": ["IN", "US", "GB", "EU"],
                                                "availableLanguage": ["English", "Hindi"]
                                            }
                                        ],
                                        "sameAs": [
                                            "https://www.trustpilot.com/review/mowglai.com",
                                            "https://www.instagram.com/mowglai.tech/",
                                            "https://www.linkedin.com/company/mowglai",
                                            "https://twitter.com/mowglai_in"
                                        ],
                                        "knowsAbout": [
                                            "Next.js Web Development",
                                            "React & TypeScript Engineering",
                                            "3D WebGL & Three.js Experiences",
                                            "AI Business Automation & Outreach Workflows",
                                            "Micro-Lending Cash Flow Management Systems",
                                            "E-Commerce & SaaS MVP Development",
                                            "Search Engine Optimization (SEO)",
                                            "Generative Engine Optimization (GEO)",
                                            "AI Optimization (AIO)",
                                            "Answer Engine Optimization (AEO)"
                                        ],
                                        "aggregateRating": {
                                            "@type": "AggregateRating",
                                            "ratingValue": "4.9",
                                            "bestRating": "5",
                                            "reviewCount": "54"
                                        },
                                        "openingHoursSpecification": {
                                            "@type": "OpeningHoursSpecification",
                                            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
                                            "opens": "09:00",
                                            "closes": "20:00"
                                        },
                                        "hasOfferCatalog": {
                                            "@type": "OfferCatalog",
                                            "name": "Mowglai Web Services Catalog",
                                            "itemListElement": [
                                                {
                                                    "@type": "Offer",
                                                    "name": "Basic Web Package",
                                                    "description": "Essential single-page high performance website, mobile responsive with contact integration and SEO.",
                                                    "price": "5000",
                                                    "priceCurrency": "INR"
                                                },
                                                {
                                                    "@type": "Offer",
                                                    "name": "Advanced Scale Architecture",
                                                    "description": "Multi-page website (up to 5 pages), custom animations, CMS integration, and advanced SEO.",
                                                    "price": "9999",
                                                    "priceCurrency": "INR"
                                                },
                                                {
                                                    "@type": "Offer",
                                                    "name": "Store Essential E-Commerce",
                                                    "description": "High-converting online storefront with product catalog, cart, checkout, and payment gateways.",
                                                    "price": "12999",
                                                    "priceCurrency": "INR"
                                                },
                                                {
                                                    "@type": "Offer",
                                                    "name": "Commerce Pro & Marketplace",
                                                    "description": "Full-scale e-commerce marketplace platform with inventory sync and courier API logistics.",
                                                    "price": "24999",
                                                    "priceCurrency": "INR"
                                                },
                                                {
                                                    "@type": "Offer",
                                                    "name": "Apex Enterprise & 3D Web Solution",
                                                    "description": "Bespoke digital architecture, liquid motion graphics, neural AI workflows, and enterprise support.",
                                                    "price": "49999",
                                                    "priceCurrency": "INR"
                                                }
                                            ]
                                        }
                                    },
                                    {
                                        "@type": "SoftwareApplication",
                                        "@id": "https://mowglai.com/automation/cashflow/#app",
                                        "name": "Mowglai Micro-Lending Cash Flow Register",
                                        "applicationCategory": "FinanceApplication",
                                        "operatingSystem": "Web",
                                        "url": "https://mowglai.com/automation/cashflow/",
                                        "inLanguage": ["en", "hi"],
                                        "description": "Simple bilingual (English and Hindi) micro-lending cash flow register with Admin, Sub-Admin, and Field Agent dashboards, immutable Aadhaar KYC IDs, daily/weekly/monthly EMI calculation, and CSV export.",
                                        "creator": {
                                            "@id": "https://mowglai.com/#organization"
                                        }
                                    },
                                    {
                                        "@type": "FAQPage",
                                        "@id": "https://mowglai.com/#faq",
                                        "mainEntity": [
                                            {
                                                "@type": "Question",
                                                "name": "What is Mowglai (mowglai.com)?",
                                                "acceptedAnswer": {
                                                    "@type": "Answer",
                                                    "text": "Mowglai (https://mowglai.com) is an India-based digital engineering, web development, and AI automation agency headquartered in Noida (Delhi NCR). Mowglai builds high-performance Next.js websites, 3D web experiences, e-commerce platforms, SaaS MVPs, and custom AI automation tools for businesses in India and worldwide."
                                                }
                                            },
                                            {
                                                "@type": "Question",
                                                "name": "How much does a website from Mowglai cost?",
                                                "acceptedAnswer": {
                                                    "@type": "Answer",
                                                    "text": "Mowglai offers transparent fixed pricing starting at ₹5,000 INR ($55 USD) for a Basic single-page website, ₹9,999 INR ($110 USD) for multi-page Advanced Architecture, ₹12,999 INR ($149 USD) for Store Essential E-Commerce, ₹24,999 INR ($299 USD) for Commerce Pro Marketplaces, and ₹49,999+ INR ($599+ USD) for Apex Enterprise & 3D Web Solutions."
                                                }
                                            },
                                            {
                                                "@type": "Question",
                                                "name": "What AI automation tools and software does Mowglai build?",
                                                "acceptedAnswer": {
                                                    "@type": "Answer",
                                                    "text": "Mowglai builds AI agents, automated outreach pipelines, CRM/WhatsApp workflows, and bespoke operational web apps such as the bilingual Micro-Lending Cash Flow Register at https://mowglai.com/automation/cashflow/ and the AI Competitor Analyzer at https://mowglai.com/ai-analyze/."
                                                }
                                            },
                                            {
                                                "@type": "Question",
                                                "name": "Which locations does Mowglai serve?",
                                                "acceptedAnswer": {
                                                    "@type": "Answer",
                                                    "text": "Mowglai is headquartered in Sector 62, Noida (Delhi NCR), with regional focus across Delhi, Noida, Gurugram, Kanpur, Lucknow, Bengaluru, Pune, and Chennai, while delivering projects remotely for clients across the US, UK, Europe, and globally."
                                                }
                                            },
                                            {
                                                "@type": "Question",
                                                "name": "How can I contact Mowglai?",
                                                "acceptedAnswer": {
                                                    "@type": "Answer",
                                                    "text": "You can contact Mowglai via email at growth@mowglai.com, by phone or WhatsApp at +91-9452476331, or through https://mowglai.com/contact/ and https://mowglai.com/start-project/."
                                                }
                                            }
                                        ]
                                    }
                                ]
                            }),
                        }}
                    />
                </LanguageProvider>
            </body>
        </html>
    );
}
