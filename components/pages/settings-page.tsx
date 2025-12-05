"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Key, Download, Upload, Trash2, Check, AlertTriangle, Eye, EyeOff, Server, Cpu } from "lucide-react"
import { loadApiConfig, saveApiConfig, exportAllData, importData, clearAllData, loadData } from "@/lib/storage"
import type { ApiConfig } from "@/lib/types"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface SettingsPageProps {
  onDataImport?: () => void // 简化为无参数回调
}

export function SettingsPage({ onDataImport }: SettingsPageProps) {
  const [apiConfig, setApiConfig] = useState<ApiConfig>({
    apiKey: "",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4",
  })
  const [showApiKey, setShowApiKey] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showImportDialog, setShowImportDialog] = useState(false)
  const [showClearDialog, setShowClearDialog] = useState(false)
  const [pendingImportData, setPendingImportData] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 加载已保存的 API 配置
  useEffect(() => {
    const config = loadApiConfig()
    setApiConfig(config)
  }, [])

  // 保存 API 配置
  const handleSaveConfig = () => {
    saveApiConfig(apiConfig)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  // 导出数据
  const handleExport = () => {
    const data = exportAllData()
    const blob = new Blob([data], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    const date = new Date().toISOString().split("T")[0]
    a.href = url
    a.download = `story-engine-backup-${date}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // 触发文件选择
  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      try {
        // 验证 JSON 格式
        JSON.parse(content)
        setPendingImportData(content)
        setShowImportDialog(true)
      } catch {
        alert("文件格式错误，请选择有效的 JSON 文件")
      }
    }
    reader.readAsText(file)
    // 重置 input 以便可以再次选择同一文件
    e.target.value = ""
  }

  // 确认导入
  const confirmImport = () => {
    if (pendingImportData) {
      importData(pendingImportData)
      onDataImport?.() // 调用回调刷新全局状态
      setPendingImportData(null)
      setShowImportDialog(false)
    }
  }

  // 确认清空
  const confirmClear = () => {
    clearAllData()
    onDataImport?.() // 调用回调刷新全局状态
    setShowClearDialog(false)
  }

  // 获取当前数据统计
  const data = loadData()
  const stats = {
    characters: data.characters.length,
    worldEntries: data.worldEntries.length,
    storyStates: data.storyStates.length,
    pastStorySums: (data.pastStorySums || []).length,
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-foreground">设置与数据</h2>
        <p className="text-muted-foreground mt-1">API 配置与数据管理</p>
      </div>

      <div className="space-y-6">
        {/* API 设置 */}
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent">
                <Key className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <CardTitle className="text-lg">API 配置</CardTitle>
                <CardDescription>设置 AI 模型的连接信息（仅保存在本地浏览器）</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* API Key */}
            <div className="space-y-2">
              <Label htmlFor="api-key" className="flex items-center gap-2">
                <Key className="w-4 h-4" />
                API Key
              </Label>
              <div className="relative">
                <Input
                  id="api-key"
                  type={showApiKey ? "text" : "password"}
                  placeholder="sk-..."
                  value={apiConfig.apiKey}
                  onChange={(e) => setApiConfig({ ...apiConfig, apiKey: e.target.value })}
                  className="bg-background border-border pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">您的 API Key 仅存储在本地浏览器中，不会上传到任何服务器</p>
            </div>

            {/* Base URL */}
            <div className="space-y-2">
              <Label htmlFor="base-url" className="flex items-center gap-2">
                <Server className="w-4 h-4" />
                Base URL
              </Label>
              <Input
                id="base-url"
                type="text"
                placeholder="https://api.openai.com/v1"
                value={apiConfig.baseUrl}
                onChange={(e) => setApiConfig({ ...apiConfig, baseUrl: e.target.value })}
                className="bg-background border-border"
              />
              <p className="text-xs text-muted-foreground">可替换为其他兼容 OpenAI API 的服务商地址</p>
            </div>

            {/* Model */}
            <div className="space-y-2">
              <Label htmlFor="model" className="flex items-center gap-2">
                <Cpu className="w-4 h-4" />
                模型名称
              </Label>
              <Input
                id="model"
                type="text"
                placeholder="gpt-4"
                value={apiConfig.model}
                onChange={(e) => setApiConfig({ ...apiConfig, model: e.target.value })}
                className="bg-background border-border"
              />
              <p className="text-xs text-muted-foreground">例如：gpt-4, gpt-3.5-turbo, claude-3-opus 等</p>
            </div>

            <Button onClick={handleSaveConfig} className="mt-2">
              {saved ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  已保存
                </>
              ) : (
                "保存配置"
              )}
            </Button>
          </CardContent>
        </Card>

        {/* 数据导入导出 */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg">数据管理</CardTitle>
            <CardDescription>导入导出项目数据，备份您的创作内容</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 数据统计 */}
            <div className="p-4 rounded-lg bg-background border border-border">
              <p className="text-sm text-muted-foreground mb-2">当前数据统计</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <span>
                  人物: <strong className="text-foreground">{stats.characters}</strong>
                </span>
                <span>
                  世界设定: <strong className="text-foreground">{stats.worldEntries}</strong>
                </span>
                <span>
                  剧情状态: <strong className="text-foreground">{stats.storyStates}</strong>
                </span>
                <span>
                  过往剧情: <strong className="text-foreground">{stats.pastStorySums}</strong>
                </span>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex flex-wrap gap-4">
              <Button variant="outline" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                导出数据
              </Button>
              <Button variant="outline" onClick={handleImportClick}>
                <Upload className="w-4 h-4 mr-2" />
                导入数据
              </Button>
              <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} className="hidden" />
              <Button variant="destructive" onClick={() => setShowClearDialog(true)}>
                <Trash2 className="w-4 h-4 mr-2" />
                清空数据
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 关于 */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg">关于</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground space-y-2">
              <p>Story Engine v0.1.0</p>
              <p>一个基于 AI 的剧情推演工具，帮助作家和游戏设计师探索故事可能性。</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 导入确认弹窗 */}
      <AlertDialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              确认导入数据
            </AlertDialogTitle>
            <AlertDialogDescription>
              导入操作将覆盖当前所有数据（包括 {stats.characters} 个人物、{stats.worldEntries} 条世界设定、
              {stats.storyStates} 条剧情状态、{stats.pastStorySums} 条过往剧情）。此操作不可撤销，是否继续？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmImport}>确认导入</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 清空确认弹窗 */}
      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              确认清空数据
            </AlertDialogTitle>
            <AlertDialogDescription>
              此操作将永久删除所有数据（包括 {stats.characters} 个人物、{stats.worldEntries} 条世界设定、
              {stats.storyStates} 条剧情状态、{stats.pastStorySums} 条过往剧情）。建议先导出备份，此操作不可撤销！
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmClear} className="bg-destructive hover:bg-destructive/90">
              确认清空
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
