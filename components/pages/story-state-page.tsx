"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Clock, User, Sparkles, AlertCircle, Loader2, FileText, MessageSquare } from "lucide-react"
import type { AppData, StoryState, ApiConfig } from "@/lib/types"

interface StoryStatePageProps {
  data: AppData
  apiConfig: ApiConfig
}

export function StoryStatePage({ data, apiConfig }: StoryStatePageProps) {
  // 选中的角色ID列表，"none" 表示不选择任何角色
  const [selectedCharacterIds, setSelectedCharacterIds] = useState<string[]>([])
  const [selectNone, setSelectNone] = useState(false)

  // 输入区
  const [newContent, setNewContent] = useState("")
  const [analysisPrompt, setAnalysisPrompt] = useState("")

  // AI 分析结果
  const [analysisResult, setAnalysisResult] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 获取最新的剧情状态
  const latestStoryState: StoryState | null =
    data.storyStates.length > 0 ? data.storyStates.sort((a, b) => b.updatedAt - a.updatedAt)[0] : null

  // 处理角色选择
  const handleCharacterToggle = (charId: string) => {
    if (selectNone) setSelectNone(false)
    setSelectedCharacterIds((prev) => (prev.includes(charId) ? prev.filter((id) => id !== charId) : [...prev, charId]))
  }

  // 处理"无"选项
  const handleSelectNone = () => {
    setSelectNone(!selectNone)
    if (!selectNone) {
      setSelectedCharacterIds([])
    }
  }

  // 构建发送给 AI 的 Prompt
  const buildPrompt = (): string => {
    const parts: string[] = []

    if (data.worldEntries.length > 0) {
      parts.push("【世界设定】")
      data.worldEntries.forEach((entry) => {
        parts.push(`${entry.title}：${entry.description}`)
      })
      parts.push("")
    }

    if (data.pastStorySums.length > 0) {
      parts.push("【过往剧情摘要】")
      const sortedSums = [...data.pastStorySums].sort((a, b) => a.createdAt - b.createdAt)
      sortedSums.forEach((sum) => {
        parts.push(`[${sum.timePoint}] ${sum.summary}`)
      })
      parts.push("")
    }

    // 3. 添加选中的人物设定（如果不是选"无"）
    if (!selectNone && selectedCharacterIds.length > 0) {
      const selectedChars = data.characters.filter((c) => selectedCharacterIds.includes(c.id))
      parts.push("【选中的人物设定】")
      selectedChars.forEach((char) => {
        parts.push(
          `
角色：${char.name}
外貌：${char.appearance}
身份/阵营：${char.identity}
核心性格与行为：${char.personality}
核心欲望/动机/决策逻辑：${char.motivation}
当前状态：${char.currentState}
人际关系视角：${char.relationships}
对主角好感度：${char.affinity}
`.trim(),
        )
      })
      parts.push("")
    }

    // 4. 添加当前剧情状态
    if (latestStoryState) {
      parts.push("【当前剧情状态】")
      parts.push(`时间点：${latestStoryState.currentTime}`)
      parts.push(`局势摘要：${latestStoryState.situationSummary}`)
      if (latestStoryState.recentEvents.length > 0) {
        parts.push(`最近事件：\n${latestStoryState.recentEvents.map((e, i) => `${i + 1}. ${e}`).join("\n")}`)
      }
      parts.push("")
    }

    // 5. 添加用户输入的新正文
    if (newContent.trim()) {
      parts.push("【最新正文/大纲】")
      parts.push(newContent.trim())
      parts.push("")
    }

    // 6. 添加用户的分析指令（优先级最高）
    if (analysisPrompt.trim()) {
      parts.push("【用户分析指令（请优先遵循）】")
      parts.push(analysisPrompt.trim())
    }

    return parts.join("\n")
  }

  const handleAnalyze = async () => {
    // 校验 API 配置
    if (!apiConfig.apiKey) {
      setError("请先在「设置与数据」页面配置 API Key")
      return
    }

    setIsAnalyzing(true)
    setError(null)
    setAnalysisResult("")

    const systemMessage =
      "你是一个专业的小说剧情分析助手。请根据用户提供的人物设定、剧情状态和最新内容，按照用户的分析指令进行分析。输出应该清晰、有条理。"
    const userPrompt = buildPrompt()

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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
          // 实时更新显示
          setAnalysisResult(fullText)
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "分析失败，请重试")
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-foreground">剧情控制台</h2>
        <p className="text-muted-foreground mt-1">AI 辅助分析剧情状态与人物动态</p>
      </div>

      {/* 状态展示区 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* 当前剧情状态卡片 */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              当前剧情状态
            </CardTitle>
          </CardHeader>
          <CardContent>
            {latestStoryState ? (
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">时间点</p>
                  <p className="text-sm text-foreground">{latestStoryState.currentTime}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">局势摘要</p>
                  <p className="text-sm text-foreground line-clamp-3">{latestStoryState.situationSummary}</p>
                </div>
                {latestStoryState.recentEvents.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">最近事件</p>
                    <ul className="text-sm text-foreground space-y-1">
                      {latestStoryState.recentEvents.slice(0, 3).map((event, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-muted-foreground">•</span>
                          <span className="line-clamp-1">{event}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">暂无剧情状态，请在「设定管理」中添加</p>
            )}
          </CardContent>
        </Card>

        {/* 人物状态卡片 */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              人物当前状态
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.characters.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {data.characters.map((char) => (
                  <div key={char.id} className="p-2 rounded-md bg-muted/50 border border-border">
                    <p className="text-sm font-medium text-foreground truncate">{char.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{char.currentState || "状态正常"}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">暂无人物，请在「设定管理」中添加</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 角色选择区 */}
      <Card className="bg-card border-border mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">选择分析角色</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {/* "无" 选项 */}
            <div className="flex items-center space-x-2">
              <Checkbox id="select-none" checked={selectNone} onCheckedChange={() => handleSelectNone()} />
              <Label htmlFor="select-none" className="text-sm cursor-pointer text-muted-foreground">
                无（不分析角色）
              </Label>
            </div>

            {/* 角色列表 */}
            {data.characters.map((char) => (
              <div key={char.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`char-${char.id}`}
                  checked={selectedCharacterIds.includes(char.id)}
                  onCheckedChange={() => handleCharacterToggle(char.id)}
                  disabled={selectNone}
                />
                <Label
                  htmlFor={`char-${char.id}`}
                  className={`text-sm cursor-pointer ${selectNone ? "text-muted-foreground/50" : "text-foreground"}`}
                >
                  {char.name}
                </Label>
              </div>
            ))}

            {data.characters.length === 0 && <p className="text-sm text-muted-foreground">暂无人物可选</p>}
          </div>

          {selectedCharacterIds.length > 0 && !selectNone && (
            <div className="mt-3 flex flex-wrap gap-1">
              <span className="text-xs text-muted-foreground">已选：</span>
              {selectedCharacterIds.map((id) => {
                const char = data.characters.find((c) => c.id === id)
                return char ? (
                  <Badge key={id} variant="secondary" className="text-xs">
                    {char.name}
                  </Badge>
                ) : null
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI 分析区 - 左右布局 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 左侧：输入区 */}
        <div className="space-y-4">
          {/* 正文输入 */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                输入最新正文/大纲
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="在这里粘贴或输入最新的小说正文或大纲内容..."
                className="min-h-[200px] bg-background border-border resize-none"
              />
            </CardContent>
          </Card>

          {/* 分析指令输入 */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary" />
                分析指令 (Prompt)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={analysisPrompt}
                onChange={(e) => setAnalysisPrompt(e.target.value)}
                placeholder="例如：分析这段剧情中各角色的情绪变化和立场转变，指出可能的剧情走向..."
                className="min-h-[100px] bg-background border-border resize-none"
              />
              <p className="text-xs text-muted-foreground mt-2">此指令优先级最高，AI 将优先遵循您的分析要求</p>
            </CardContent>
          </Card>

          {/* 分析按钮 */}
          <Button
            onClick={handleAnalyze}
            disabled={isAnalyzing || (!newContent.trim() && !analysisPrompt.trim())}
            className="w-full"
            size="lg"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                AI 分析中...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                AI 分析并更新状态
              </>
            )}
          </Button>

          {/* 错误提示 */}
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-destructive/10 border border-destructive/20">
              <AlertCircle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}
        </div>

        {/* 右侧：审核面板 */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              审核面板 - AI 分析结果
              {isAnalyzing && (
                <Badge variant="secondary" className="ml-2 animate-pulse">
                  实时输出中...
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={analysisResult}
              onChange={(e) => setAnalysisResult(e.target.value)}
              placeholder="AI 分析结果将显示在这里，您可以直接编辑修改..."
              className="min-h-[400px] bg-background border-border resize-none font-mono text-sm leading-relaxed"
            />
            <p className="text-xs text-muted-foreground mt-2">您可以直接在上方编辑 AI 生成的内容</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
