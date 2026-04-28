import { GoogleGenerativeAI } from '@google/generative-ai'

export async function generateSummary(title: string, body: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set')

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  const prompt = `Write a concise ~200-word summary for the following blog post.

Title: ${title}

Content: ${body}

Provide only the summary text, no headings or extra formatting.`

  const result = await model.generateContent(prompt)
  return result.response.text()
}
