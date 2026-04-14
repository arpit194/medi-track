export type LlmContent =
  | { type: 'text'; text: string }
  | { type: 'image'; base64: string; mediaType: string }

export type LlmUsage = {
  inputTokens: number
  outputTokens: number
  provider: string
  model: string
}

export interface LlmProvider {
  extract(content: LlmContent, prompt: string): Promise<{ text: string; usage: LlmUsage }>
}
