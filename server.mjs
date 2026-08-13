import express from 'express'
import cors from 'cors'
import axios from 'axios'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// ----------------------------------
// Test route
// ----------------------------------

app.get('/', (req, res) => {
  res.send('PinGenie AI server is running')
})

// ----------------------------------
// AI: Generate 3 Pinterest variants
// ----------------------------------

app.post('/api/generate', async (req, res) => {
  try {
    const {
      topic,
      audience,
      tone,
      language,
      style,
    } = req.body

    if (!topic || !topic.trim()) {
      return res.status(400).json({
        error: 'Please enter a topic.',
      })
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: 'OPENAI_API_KEY is missing.',
      })
    }

    const prompt = `
You are an expert Pinterest content strategist and Pinterest SEO copywriter.

Create 3 clearly different Pinterest content variants.

Input:
Topic: ${topic}
Target audience: ${audience}
Tone of voice: ${tone}
Language: ${language}
Visual style: ${style}

Return ONLY valid JSON.

Use exactly this structure:

{
  "variants": [
    {
      "title": "Pinterest SEO title",
      "description": "Pinterest SEO description",
      "keywords": [
        "keyword 1",
        "keyword 2",
        "keyword 3",
        "keyword 4",
        "keyword 5"
      ],
      "altText": "Accessible description of the ideal image",
      "cta": "Short CTA",
      "overlayText": "Short headline for the Pin",
      "imageQuery": "Short English image search query"
    },
    {
      "title": "...",
      "description": "...",
      "keywords": ["...", "...", "...", "...", "..."],
      "altText": "...",
      "cta": "...",
      "overlayText": "...",
      "imageQuery": "..."
    },
    {
      "title": "...",
      "description": "...",
      "keywords": ["...", "...", "...", "...", "..."],
      "altText": "...",
      "cta": "...",
      "overlayText": "...",
      "imageQuery": "..."
    }
  ]
}

Rules:

- Write Pinterest content in ${language}.
- imageQuery must always be written in English.
- All 3 variants must be noticeably different.
- Variant 1 should be practical/search-focused.
- Variant 2 should be inspirational.
- Variant 3 should be curiosity-driven.
- Generate exactly 5 keywords per variant.
- Keep overlayText short.
- Keep CTA short.
- Do not keyword stuff.
- Do not use markdown.
- Return JSON only.
`

    console.log(
      'Generating 3 Pinterest variants for:',
      topic
    )

    const openAIResponse = await axios.post(
      'https://api.openai.com/v1/responses',
      {
        model: 'gpt-5-mini',
        input: prompt,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
      }
    )

    const raw = openAIResponse.data

    let outputText = ''

    if (Array.isArray(raw.output)) {
      for (const item of raw.output) {
        if (
          item.type === 'message' &&
          Array.isArray(item.content)
        ) {
          for (const content of item.content) {
            if (
              content.type === 'output_text' &&
              content.text
            ) {
              outputText += content.text
            }
          }
        }
      }
    }

    if (!outputText) {
      return res.status(500).json({
        error: 'AI returned no content.',
      })
    }

    const cleaned = outputText
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim()

    let data

    try {
      data = JSON.parse(cleaned)
    } catch {
      console.error('Invalid AI JSON:', cleaned)

      return res.status(500).json({
        error: 'AI returned invalid JSON.',
      })
    }

    if (
      !Array.isArray(data.variants) ||
      data.variants.length !== 3
    ) {
      return res.status(500).json({
        error: 'AI did not return 3 variants.',
      })
    }

    console.log(
      '3 Pinterest variants generated successfully.'
    )

    return res.json({
      variants: data.variants,
    })
  } catch (error) {
    console.error(
      'OPENAI ERROR:',
      error.response?.data || error.message
    )

    return res
      .status(error.response?.status || 500)
      .json({
        error:
          error.response?.data?.error?.message ||
          error.message ||
          'AI generation failed.',
      })
  }
})

// ----------------------------------
// Unsplash dynamic image search
// ----------------------------------

app.get('/api/image', async (req, res) => {
  try {
    const {
      query,
      index = '0',
    } = req.query

    if (!query) {
      return res.status(400).json({
        error: 'Image query is required.',
      })
    }

    if (!process.env.UNSPLASH_ACCESS_KEY) {
      return res.status(500).json({
        error:
          'UNSPLASH_ACCESS_KEY is missing.',
      })
    }

    // Different page for each variant
    const page = Number(index) + 1

    console.log(
      `Searching Unsplash: ${query} - variant ${page}`
    )

    const unsplashResponse = await axios.get(
      'https://api.unsplash.com/search/photos',
      {
        params: {
          query,
          page,
          per_page: 1,
          orientation: 'portrait',
        },

        headers: {
          Authorization:
            `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
          'Accept-Version': 'v1',
        },
      }
    )

    const data = unsplashResponse.data

    if (
      !Array.isArray(data.results) ||
      data.results.length === 0
    ) {
      return res.status(404).json({
        error: 'No image found.',
      })
    }

    const photo = data.results[0]

    console.log(
      'Unsplash image found:',
      photo.id
    )

    return res.json({
      imageUrl:
        photo.urls?.regular ||
        photo.urls?.full ||
        '',

      imageAlt:
        photo.alt_description ||
        photo.description ||
        query,

      photographer:
        photo.user?.name ||
        '',

      photographerUrl:
        photo.user?.links?.html ||
        '',
    })
  } catch (error) {
    console.error(
      'UNSPLASH ERROR:',
      error.response?.data || error.message
    )

    return res
      .status(error.response?.status || 500)
      .json({
        error:
          error.response?.data?.errors?.[0] ||
          error.message ||
          'Image search failed.',
      })
  }
})

// ----------------------------------
// Start local StackBlitz server
// ----------------------------------

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `PinGenie server running on port ${PORT}`
  )
})