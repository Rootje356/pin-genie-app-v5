import axios from 'axios'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method not allowed',
    })
  }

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
- Write the Pinterest content in ${language}.
- imageQuery must always be in English.
- All 3 variants must be noticeably different.
- Variant 1 can be practical/search-focused.
- Variant 2 can be inspirational.
- Variant 3 can be curiosity-driven.
- Generate exactly 5 keywords per variant.
- Keep overlayText short.
- Keep CTA short.
- Do not keyword stuff.
- Do not use markdown.
- Return JSON only.
`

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

    const data = JSON.parse(cleaned)

    if (
      !Array.isArray(data.variants) ||
      data.variants.length !== 3
    ) {
      return res.status(500).json({
        error: 'AI did not return 3 variants.',
      })
    }

    return res.status(200).json({
      variants: data.variants,
    })
  } catch (error) {
    console.error(
      'API ERROR:',
      error.response?.data || error.message
    )

    return res.status(
      error.response?.status || 500
    ).json({
      error:
        error.response?.data?.error?.message ||
        error.message ||
        'AI generation failed.',
    })
  }
}