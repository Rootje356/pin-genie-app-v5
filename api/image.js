export default async function handler(req, res) {
  try {
    if (req.method !== 'GET') {
      return res.status(405).json({
        error: 'Method not allowed',
      })
    }

    const { query, index = '0' } = req.query

    if (!query) {
      return res.status(400).json({
        error: 'Image query is required.',
      })
    }

    if (!process.env.UNSPLASH_ACCESS_KEY) {
      return res.status(500).json({
        error: 'UNSPLASH_ACCESS_KEY is missing.',
      })
    }

    const page = Number(index) + 1

    const url =
      `https://api.unsplash.com/search/photos` +
      `?query=${encodeURIComponent(query)}` +
      `&page=${page}` +
      `&per_page=1` +
      `&orientation=portrait`

    const response = await fetch(url, {
      headers: {
        Authorization:
          `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
        'Accept-Version': 'v1',
      },
    })

    const data = await response.json()

    if (!response.ok) {
      console.error('Unsplash API error:', data)

      return res.status(response.status).json({
        error:
          data?.errors?.[0] ||
          'Unsplash request failed.',
      })
    }

    if (
      !Array.isArray(data.results) ||
      data.results.length === 0
    ) {
      return res.status(404).json({
        error: 'No image found.',
      })
    }

    const photo = data.results[0]

    return res.status(200).json({
      imageUrl:
        photo.urls?.regular ||
        photo.urls?.full ||
        '',

      imageAlt:
        photo.alt_description ||
        photo.description ||
        query,

      photographer:
        photo.user?.name || '',

      photographerUrl:
        photo.user?.links?.html || '',
    })
  } catch (error) {
    console.error('IMAGE API ERROR:', error)

    return res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : 'Image search failed.',
    })
  }
}