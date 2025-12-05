"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Play, Sparkles, Users, Globe, Copy, Check, Loader2, AlertCircle } from "lucide-react"
import type { AppData, ApiConfig } from "@/lib/types"

interface SimulationPageProps {
  data: AppData
  apiConfig: ApiConfig
}

type SimulationMode = "micro" | "macro"

interface MicroResult {
  character: string
  content: string
}

const MICRO_DEFAULT_GUIDANCE = "结合过往发生的关键剧情，以第一人称分别模拟每个角色的心理活动、对话和行动预演。"
const MACRO_DEFAULT_GUIDANCE = "基于过往局势，以历史学家视角分析事件对朝堂各方势力的影响。"

export function SimulationPage({ data, apiConfig }: SimulationPageProps) {
  const [mode, setMode] = useState<SimulationMode>("micro")
  const [triggerEvent, setTriggerEvent] = useState("")
  const [guidance, setGuidance] = useState(MICRO_DEFAULT_GUIDANCE)
  const [selectedCharacterIds, setSelectedCharacterIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 微观模式结果
  const [microResults, setMicroResults] = useState<MicroResult[]>([])
  // 宏观模式结果
  const [macroResult, setMacroResult] = useState("")
  const [streamingText, setStreamingText] = useState("")

  // 复制状态
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // 模式切换时自动更新导向文本
  useEffect(() => {
    if (mode === "micro") {
      setGuidance(MICRO_DEFAULT_GUIDANCE)
    } else {
      setGuidance(MACRO_DEFAULT_GUIDANCE)
    }
  }, [mode])

  const handleCharacterToggle = (characterId: string) => {
    setSelectedCharacterIds((prev) =>
      prev.includes(characterId) ? prev.filter((id) => id !== characterId) : [...prev, characterId],
    )
  }

  const handleSelectNone = () => {
    setSelectedCharacterIds([])
  }

  const handleSelectAll = () => {
    setSelectedCharacterIds(data.characters.map((c) => c.id))
  }

  const buildPrompt = () => {
    const worldSettings = data.worldEntries.map((w) => `【${w.title}】\n${w.description}`).join("\n\n")

    const pastStories = (data.pastStorySums || []).map((p) => `[${p.timePoint}] ${p.summary}`).join("\n")

    const currentStory = data.storyStates
      .map((s) => `时间：${s.currentTime}\n局势：${s.situationSummary}\n近期事件：${s.recentEvents.join("、")}`)
      .join("\n\n")

    if (mode === "micro") {
      const selectedChars = data.characters.filter((c) => selectedCharacterIds.includes(c.id))
      const characterSettings = selectedChars
        .map(
          (c) =>
            `【${c.name}】\n身份：${c.identity}\n外貌：${c.appearance}\n性格：${c.personality}\n动机：${c.motivation}\n当前状态：${c.currentState}\n人际关系：${c.relationships}\n好感度：${c.affinity}`,
        )
        .join("\n\n")

      return `## 参与角色设定
${characterSettings || "（无选中角色）"}

## 世界设定
${worldSettings || "（无）"}

## 过往剧情摘要
${pastStories || "（无）"}

## 当前剧情状态
${currentStory || "（无）"}

## 触发事件
${triggerEvent}

## 推演导向
${guidance}`
    } else {
      return `## 世界设定
${worldSettings || "（无）"}

## 过往剧情摘要
${pastStories || "（无）"}

## 当前剧情状态
${currentStory || "（无）"}

## 触发事件
${triggerEvent}

## 推演导向
${guidance}`
    }
  }

  const handleSimulate = async () => {
    if (!apiConfig.apiKey) {
      setError("请先在「设置与数据」页面配置 API Key")
      return
    }

    if (!triggerEvent.trim()) {
      setError("请输入触发事件")
      return
    }

    if (mode === "micro" && selectedCharacterIds.length === 0) {
      setError("微观模式下请至少选择一个角色")
      return
    }

    setIsLoading(true)
    setError(null)
    setMicroResults([])
    setMacroResult("")
    setStreamingText("")

    const systemMessage =
      mode === "micro"
        ? `你是一个小说辅助AI。请根据用户提供的设定进行角色扮演。重要：请务必按照以下 JSON 格式返回结果，以便前端渲染卡片：[{"character": "姓名", "content": "内容..."}, ...]。不要添加任何额外的文字说明。`
        : `你是一个历史推演AI。请直接输出纯文本分析报告，不要使用 JSON 格式。`

    const userPrompt = buildPrompt()

    try {
      const response = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          systemMessage,
          userPrompt,
          apiKey: apiConfig.apiKey,
          baseUrl: apiConfig.baseUrl,
          model: apiConfig.model,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `API 请求失败: ${response.status}`)
      }

      // 流式读取响应
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullText = ""

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          fullText += chunk
          setStreamingText(fullText)

          // 宏观模式实时更新显示
          if (mode === "macro") {
            setMacroResult(fullText)
          }
        }
      }

      // 流式完成后处理结果
      if (mode === "micro") {
        try {
          const jsonMatch = fullText.match(/\[[\s\S]*\]/)
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]) as MicroResult[]
            setMicroResults(parsed)
          } else {
            setMicroResults([{ character: "AI 输出", content: fullText }])
          }
        } catch {
          setMicroResults([{ character: "AI 输出", content: fullText }])
        }
      } else {
        setMacroResult(fullText)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "推演请求失败")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleMicroResultChange = (index: number, newContent: string) => {
    setMicroResults((prev) => prev.map((r, i) => (i === index ? { ...r, content: newContent } : r)))
  }

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-foreground">推演沙盘</h2>
        <p className="text-muted-foreground mt-1">AI 驱动的人物模拟与局势分析</p>
      </div>

      <div className="flex-1 grid grid-cols-1 xl:grid-cols-2 gap-6 min-h-0 overflow-auto">
        {/* 左侧：输入控制区 */}
        <div className="flex flex-col gap-4">
          {/* 模式选择 */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">推演模式</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="mode"
                  checked={mode === "micro"}
                  onChange={() => setMode("micro")}
                  className="w-4 h-4 accent-primary"
                />
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  A模式：微观（人物反应）
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="mode"
                  checked={mode === "macro"}
                  onChange={() => setMode("macro")}
                  className="w-4 h-4 accent-primary"
                />
                <span className="flex items-center gap-1.5">
                  <Globe className="w-4 h-4" />
                  B模式：宏观（局势变化）
                </span>
              </label>
            </CardContent>
          </Card>

          {/* 触发事件 */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">触发事件</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="如：皇帝召见群臣、边关告急..."
                value={triggerEvent}
                onChange={(e) => setTriggerEvent(e.target.value)}
                className="bg-background border-border"
              />
            </CardContent>
          </Card>

          {/* 推演导向 */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                推演导向
                <Badge variant="secondary" className="text-xs font-normal">
                  Guidance Prompt
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="输入推演的侧重方向..."
                value={guidance}
                onChange={(e) => setGuidance(e.target.value)}
                className="min-h-[100px] bg-background border-border resize-none"
              />
              <p className="text-xs text-muted-foreground mt-2">切换模式时自动填充默认模板，可自由修改</p>
            </CardContent>
          </Card>

          {/* 角色选择 - 仅微观模式显示 */}
          {mode === "micro" && (
            <Card className="bg-card border-border flex-1 min-h-[200px]">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    选择参与角色
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={handleSelectNone}>
                      清空
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleSelectAll}>
                      全选
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {data.characters.length === 0 ? (
                  <p className="text-muted-foreground text-sm">暂无人物，请先在「设定管理」页面添加</p>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {data.characters.map((char) => (
                      <label
                        key={char.id}
                        className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedCharacterIds.includes(char.id)
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-muted-foreground"
                        }`}
                      >
                        <Checkbox
                          checked={selectedCharacterIds.includes(char.id)}
                          onCheckedChange={() => handleCharacterToggle(char.id)}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{char.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{char.identity}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
                {selectedCharacterIds.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {selectedCharacterIds.map((id) => {
                      const char = data.characters.find((c) => c.id === id)
                      return char ? (
                        <Badge key={id} variant="secondary">
                          {char.name}
                        </Badge>
                      ) : null
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* 开始推演按钮 */}
          <Button size="lg" onClick={handleSimulate} disabled={isLoading} className="w-full">
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                推演中...
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mr-2" />
                开始推演
              </>
            )}
          </Button>

          {/* 错误提示 */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* 右侧：结果展示区 */}
        <Card className="bg-card border-border flex flex-col min-h-[500px]">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              {mode === "micro" ? "人物反应推演" : "局势推演报告"}
              {isLoading && (
                <Badge variant="secondary" className="ml-2 animate-pulse">
                  实时输出中...
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto p-4">
            {isLoading && streamingText ? (
              <div className="h-full flex flex-col">
                <Textarea
                  value={streamingText}
                  readOnly
                  className="flex-1 min-h-[400px] resize-none bg-background border-border font-mono text-sm"
                />
              </div>
            ) : mode === "micro" ? (
              /* 微观模式：卡片流 */
              microResults.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {microResults.map((result, index) => (
                    <div key={index} className="border border-border rounded-lg overflow-hidden">
                      <div className="bg-muted/50 px-4 py-2 border-b border-border flex items-center justify-between">
                        <span className="font-medium">{result.character}</span>
                        <Button variant="ghost" size="sm" onClick={() => handleCopy(result.content, `micro-${index}`)}>
                          {copiedId === `micro-${index}` ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                      <Textarea
                        value={result.content}
                        onChange={(e) => handleMicroResultChange(index, e.target.value)}
                        className="min-h-[150px] border-0 rounded-none resize-none focus-visible:ring-0 bg-background"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">准备就绪</p>
                    <p className="text-sm text-muted-foreground mt-2">选择角色并输入触发事件，开始人物模拟</p>
                  </div>
                </div>
              )
            ) : /* 宏观模式：单栏宽屏 */
            macroResult ? (
              <div className="h-full flex flex-col">
                <div className="flex justify-end mb-2">
                  <Button variant="ghost" size="sm" onClick={() => handleCopy(macroResult, "macro")}>
                    {copiedId === "macro" ? (
                      <>
                        <Check className="w-4 h-4 mr-1.5 text-green-500" />
                        已复制
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-1.5" />
                        复制
                      </>
                    )}
                  </Button>
                </div>
                <Textarea
                  value={macroResult}
                  onChange={(e) => setMacroResult(e.target.value)}
                  className="flex-1 min-h-[400px] resize-none bg-background border-border"
                />
              </div>
            ) : (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center mx-auto mb-4">
                    <Globe className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground">准备就绪</p>
                  <p className="text-sm text-muted-foreground mt-2">输入触发事件，开始局势分析</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
