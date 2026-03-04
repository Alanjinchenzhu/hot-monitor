import { Sentiment } from '@prisma/client';

/**
 * OpenRouter AI 服务
 * @description 封装 OpenRouter API 调用
 */
export class AIService {
  private apiKey: string;
  private model: string;
  private baseUrl = 'https://openrouter.ai/api/v1';

  constructor() {
    this.apiKey = process.env.OPENROUTER_API_KEY || '';
    this.model = process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat';
  }

  /**
   * 调用 OpenRouter API
   */
  private async callAPI(prompt: string, systemPrompt?: string): Promise<string> {
    if (!this.apiKey) {
      throw new Error('OpenRouter API Key 未配置');
    }

    const messages: Array<{ role: string; content: string }> = [];
    
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://hot-monitor.local',
        'X-Title': 'Hot Monitor',
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenRouter API 错误: ${error}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '';
  }

  /**
   * 查询扩展
   * @description 使用 AI 扩展搜索关键词，提升召回率
   */
  async expandQuery(query: string): Promise<string[]> {
    const systemPrompt = `你是一个搜索专家。根据用户输入的关键词，生成相关的搜索词。
输出格式：每行一个关键词，不要编号，不要解释。最多生成5个相关词。`;

    const result = await this.callAPI(query, systemPrompt);
    return result.split('\n').filter(line => line.trim()).slice(0, 5);
  }

  /**
   * 内容审核与分析
   * @description 分析内容的相关性、重要性、情感等
   */
  async analyzeContent(
    title: string,
    content: string,
    topicKeywords: string[]
  ): Promise<{
    relevanceScore: number;
    importanceLevel: number;
    sentiment: Sentiment;
    keywords: string[];
    summary: string;
    isVerified: boolean;
  }> {
    const systemPrompt = `你是一个内容分析专家。分析给定的内容并返回 JSON 格式的结果。
返回格式：
{
  "relevanceScore": 0.0-1.0,
  "importanceLevel": 1-5,
  "sentiment": "POSITIVE" | "NEUTRAL" | "NEGATIVE",
  "keywords": ["关键词1", "关键词2"],
  "summary": "内容摘要",
  "isVerified": true/false
}`;

    const prompt = `标题: ${title}
内容: ${content.slice(0, 2000)}
话题关键词: ${topicKeywords.join(', ')}

请分析这段内容的相关性、重要性、情感倾向，并提取关键词和生成摘要。`;

    const result = await this.callAPI(prompt, systemPrompt);
    
    try {
      const parsed = JSON.parse(result);
      return {
        relevanceScore: Math.min(1, Math.max(0, parsed.relevanceScore || 0.5)),
        importanceLevel: Math.min(5, Math.max(1, parsed.importanceLevel || 3)),
        sentiment: ['POSITIVE', 'NEGATIVE'].includes(parsed.sentiment) 
          ? parsed.sentiment 
          : 'NEUTRAL',
        keywords: Array.isArray(parsed.keywords) ? parsed.keywords.slice(0, 10) : [],
        summary: parsed.summary || '',
        isVerified: Boolean(parsed.isVerified),
      };
    } catch {
      return {
        relevanceScore: 0.5,
        importanceLevel: 3,
        sentiment: 'NEUTRAL',
        keywords: [],
        summary: '',
        isVerified: false,
      };
    }
  }

  /**
   * 生成摘要
   */
  async generateSummary(text: string): Promise<string> {
    const systemPrompt = '你是一个摘要专家。请生成简洁的内容摘要，不超过200字。';
    return this.callAPI(text.slice(0, 3000), systemPrompt);
  }

  /**
   * 情感分析
   */
  async analyzeSentiment(text: string): Promise<Sentiment> {
    const systemPrompt = `分析文本的情感倾向。只返回一个词：POSITIVE、NEUTRAL 或 NEGATIVE。`;
    const result = await this.callAPI(text.slice(0, 1000), systemPrompt);
    
    if (result.includes('POSITIVE')) return 'POSITIVE';
    if (result.includes('NEGATIVE')) return 'NEGATIVE';
    return 'NEUTRAL';
  }

  /**
   * 提取关键词
   */
  async extractKeywords(text: string): Promise<string[]> {
    const systemPrompt = '提取文本中的关键词。每行一个关键词，最多10个。';
    const result = await this.callAPI(text.slice(0, 2000), systemPrompt);
    return result.split('\n').filter(line => line.trim()).slice(0, 10);
  }
}

export const aiService = new AIService();
