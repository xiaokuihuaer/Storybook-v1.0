"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { WorldEntry } from "@/lib/types"

interface WorldEntryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  entry: WorldEntry | null
  onSave: (entry: Omit<WorldEntry, "id" | "createdAt" | "updatedAt">) => void
}

export function WorldEntryModal({ open, onOpenChange, entry, onSave }: WorldEntryModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  })

  useEffect(() => {
    if (entry) {
      setFormData({
        title: entry.title,
        description: entry.description,
      })
    } else {
      setFormData({
        title: "",
        description: "",
      })
    }
  }, [entry, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{entry ? "编辑世界设定" : "添加世界设定"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">标题 *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="如：河朔三镇、长安城、科举制度"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">详细描述 *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="详细描述这个世界设定的内容..."
              rows={8}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button type="submit">{entry ? "保存修改" : "创建设定"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
