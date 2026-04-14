import Anthropic from '@anthropic-ai/sdk'
import type { LlmProvider, LlmContent, LlmUsage } from './llm-provider.interface'

export class AnthropicProvider implements LlmProvider {
  private readonly client: Anthropic
  private readonly model: string

  constructor(apiKey: string, model = 'claude-sonnet-4-6') {
    this.client = new Anthropic({ apiKey })
    this.model = model
  }

  async extract(content: LlmContent, prompt: string): Promise<{ text: string; usage: LlmUsage }> {
    const contentBlock =
      content.type === 'text'
        ? ({ type: 'text' as const, text: `${prompt}\n\n---\n\n${content.text}` })
        : ({
            type: 'image' as const,
            source: {
              type: 'base64' as const,
              media_type: content.mediaType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
              data: content.base64,
            },
          })

    const messages: Anthropic.MessageParam[] = content.type === 'text'
      ? [{ role: 'user', content: [contentBlock] }]
      : [{ role: 'user', content: [contentBlock, { type: 'text', text: prompt }] }]

    const message = await this.client.messages.create({
      model: this.model,
      max_tokens: 8192,
      messages,
    })

    return {
      text: message.content.find((b) => b.type === 'text')?.text ?? '',
      usage: {
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens,
        provider: 'anthropic',
        model: this.model,
      },
    }
  }
}
