"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, X } from "lucide-react"
import type { StoryState } from "@/lib/types"

interface StoryStateModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  state: StoryState | null
  onSave: (state: Omit<StoryState, "id" | "createdAt" | "updatedAt">) => void
}

export function StoryStateModal({ open, onOpenChange, state, onSave }: StoryStateModalProps) {
  const [formData, setFormData] = useState({
    currentTime: "",
    situationSummary: "",
    recentEvents: [] as string[],
  })
  const [newEvent, setNewEvent] = useState("")

  useEffect(() => {
    if (state) {
      setFormData({
        currentTime: state.currentTime,
        situationSummary: state.situationSummary,
        recentEvents: [...state.recentEvents],
      })
    } else {
      setFormData({
        currentTime: "",
        situationSummary: "",
        recentEvents: [],
      })
    }
    setNewEvent("")
  }, [state, open])

  const addEvent = () => {
    if (newEvent.trim()) {
      setFormData({
        ...formData,
        recentEvents: [...formData.recentEvents, newEvent.trim()],
      })
      setNewEvent("")
    }
  }

  const removeEvent = (index: number) => {
    setFormData({
      ...formData,
      recentEvents: formData.recentEvents.filter((_, i) => i !== index),
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{state ? "编辑剧情状态" : "添加剧情状态"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentTime">当前时间点 *</Label>
            <Input
              id="currentTime"
              value={formData.currentTime}
              onChange={(e) => setFormData({ ...formData, currentTime: e.target.value })}
              placeholder="如：天宝十四年十一月、第三章开始"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="situationSummary">当前局势摘要 *</Label>
            <Textarea
              id="situationSummary"
              value={formData.situationSummary}
              onChange={(e) => setFormData({ ...formData, situationSummary: e.target.value })}
              placeholder="描述当前故事的整体局势..."
              rows={4}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>关键事件列表</Label>
            <div className="flex gap-2">
              <Input
                value={newEvent}
                onChange={(e) => setNewEvent(e.target.value)}
                placeholder="输入一个关键事件"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addEvent()
                  }
                }}
              />
              <Button type="button" variant="outline" size="icon" onClick={addEvent}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {formData.recentEvents.length > 0 && (
              <ul className="space-y-2 mt-2">
                {formData.recentEvents.map((event, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm bg-accent/50 px-3 py-2 rounded-md">
                    <span className="flex-1">{event}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => removeEvent(index)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button type="submit">{state ? "保存修改" : "创建剧情"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
