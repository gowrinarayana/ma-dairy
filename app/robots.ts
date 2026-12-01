import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/subscriptions', '/tracking', '/account'],
        disallow: ['/admin', '/admin/', '/delivery', '/delivery/'],
      },
    ],
    sitemap: '/sitemap.xml',
  };
}
