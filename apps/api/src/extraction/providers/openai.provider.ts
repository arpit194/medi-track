import OpenAI from 'openai'
import type { LlmProvider, LlmContent, LlmUsage } from './llm-provider.interface'

export class OpenAiProvider implements LlmProvider {
  private readonly client: OpenAI
  private readonly model: string

  constructor(apiKey: string, model = 'gpt-4o-mini') {
    this.client = new OpenAI({ apiKey })
    this.model = model
  }

  async extract(content: LlmContent, prompt: string): Promise<{ text: string; usage: LlmUsage }> {
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] =
      content.type === 'text'
        ? [{ role: 'user', content: `${prompt}\n\n---\n\n${content.text}` }]
        : [
            {
              role: 'user',
              content: [
                { type: 'image_url', image_url: { url: `data:${content.mediaType};base64,${content.base64}` } },
                { type: 'text', text: prompt },
              ],
            },
          ]

    const response = await this.client.chat.completions.create({
      model: this.model,
      max_tokens: 8192,
      messages,
    })

    return {
      text: response.choices[0]?.message?.content ?? '',
      usage: {
        inputTokens: response.usage?.prompt_tokens ?? 0,
        outputTokens: response.usage?.completion_tokens ?? 0,
        provider: 'openai',
        model: this.model,
      },
    }
  }
}
