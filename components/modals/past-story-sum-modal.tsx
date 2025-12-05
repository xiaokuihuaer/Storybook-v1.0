"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { PastStorySum } from "@/lib/types"

interface PastStorySumModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  pastStorySum: PastStorySum | null
  onSave: (sum: Omit<PastStorySum, "id" | "createdAt" | "updatedAt">) => void
}

export function PastStorySumModal({ open, onOpenChange, pastStorySum, onSave }: PastStorySumModalProps) {
  const [timePoint, setTimePoint] = useState("")
  const [summary, setSummary] = useState("")

  useEffect(() => {
    if (pastStorySum) {
      setTimePoint(pastStorySum.timePoint)
      setSummary(pastStorySum.summary)
    } else {
      setTimePoint("")
      setSummary("")
    }
  }, [pastStorySum, open])

  const handleSave = () => {
    if (!timePoint.trim() || !summary.trim()) return
    onSave({ timePoint, summary })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{pastStorySum ? "编辑过往剧情" : "添加过往剧情"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="timePoint">时间点</Label>
            <Input
              id="timePoint"
              placeholder="例：天宝十四载 十一月"
              value={timePoint}
              onChange={(e) => setTimePoint(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="summary">剧情摘要</Label>
            <Textarea
              id="summary"
              placeholder="描述该时间段发生的主要剧情..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={8}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleSave} disabled={!timePoint.trim() || !summary.trim()}>
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
