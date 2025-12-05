import { streamText } from "ai"

export async function POST(req: Request) {
  const { systemMessage, userPrompt, apiKey, baseUrl, model } = await req.json()

  if (!apiKey) {
    return new Response(JSON.stringify({ error: "API Key 未配置" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const providerModel = model || "gpt-4o-mini"

  try {
    const result = streamText({
      model: providerModel,
      messages: [
        { role: "system", content: systemMessage },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      providerOptions: {
        openaiCompatible: {
          baseURL: baseUrl || "https://api.openai.com/v1",
          apiKey: apiKey,
        },
      },
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error("[v0] Analyze API error:", error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "分析请求失败",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    )
  }
}
