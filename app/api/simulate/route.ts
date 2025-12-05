import { streamText } from "ai"

export async function POST(req: Request) {
  const { mode, systemMessage, userPrompt, apiKey, baseUrl, model } = await req.json()

  if (!apiKey) {
    return new Response(JSON.stringify({ error: "API Key 未配置" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  // 构建 provider model 字符串
  // 默认使用 openai 兼容接口
  const providerModel = model || "gpt-4o-mini"

  try {
    const result = streamText({
      model: providerModel,
      messages: [
        { role: "system", content: systemMessage },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.8,
      // 自定义 baseURL 和 apiKey
      providerOptions: {
        openaiCompatible: {
          baseURL: baseUrl || "https://api.openai.com/v1",
          apiKey: apiKey,
        },
      },
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error("[v0] Simulate API error:", error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "推演请求失败",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    )
  }
}
