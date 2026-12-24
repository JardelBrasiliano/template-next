import type { MetadataRoute } from 'next'

import { buildRobots } from '@/utils/seo'

export default function robots(): MetadataRoute.Robots {
  return buildRobots()
}
