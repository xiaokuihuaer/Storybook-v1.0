"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Character } from "@/lib/types"

interface CharacterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  character: Character | null
  onSave: (character: Omit<Character, "id" | "createdAt" | "updatedAt">) => void
}

export function CharacterModal({ open, onOpenChange, character, onSave }: CharacterModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    appearance: "",
    identity: "",
    personality: "",
    motivation: "",
    currentState: "",
    relationships: "",
    affinity: 50,
  })

  // 编辑模式时填充数据
  useEffect(() => {
    if (character) {
      setFormData({
        name: character.name,
        appearance: character.appearance,
        identity: character.identity,
        personality: character.personality,
        motivation: character.motivation,
        currentState: character.currentState,
        relationships: character.relationships,
        affinity: character.affinity,
      })
    } else {
      setFormData({
        name: "",
        appearance: "",
        identity: "",
        personality: "",
        motivation: "",
        currentState: "",
        relationships: "",
        affinity: 50,
      })
    }
  }, [character, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{character ? "编辑人物" : "添加人物"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 基础信息 */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">基础信息</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">姓名 *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="角色姓名"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="identity">身份/阵营</Label>
                <Input
                  id="identity"
                  value={formData.identity}
                  onChange={(e) => setFormData({ ...formData, identity: e.target.value })}
                  placeholder="如：唐军节度使、叛军将领"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="appearance">外貌描述</Label>
              <Textarea
                id="appearance"
                value={formData.appearance}
                onChange={(e) => setFormData({ ...formData, appearance: e.target.value })}
                placeholder="角色的外貌特征..."
                rows={2}
              />
            </div>
          </div>

          {/* 核心属性 */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">核心属性</h4>
            <div className="space-y-2">
              <Label htmlFor="personality">核心性格与行为</Label>
              <Textarea
                id="personality"
                value={formData.personality}
                onChange={(e) => setFormData({ ...formData, personality: e.target.value })}
                placeholder="描述角色的性格特点、行为模式..."
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="motivation">核心欲望/动机/决策逻辑</Label>
              <Textarea
                id="motivation"
                value={formData.motivation}
                onChange={(e) => setFormData({ ...formData, motivation: e.target.value })}
                placeholder="角色的目标、驱动力、如何做决定..."
                rows={3}
              />
            </div>
          </div>

          {/* 动态状态 */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">动态状态</h4>
            <div className="space-y-2">
              <Label htmlFor="currentState">当前状态</Label>
              <Input
                id="currentState"
                value={formData.currentState}
                onChange={(e) => setFormData({ ...formData, currentState: e.target.value })}
                placeholder="如：受伤、焦虑、逃亡中"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="relationships">人际关系视角</Label>
              <Textarea
                id="relationships"
                value={formData.relationships}
                onChange={(e) => setFormData({ ...formData, relationships: e.target.value })}
                placeholder="对其他关键角色的看法..."
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="affinity">对主角好感度: {formData.affinity}</Label>
              <input
                type="range"
                id="affinity"
                min="-100"
                max="100"
                value={formData.affinity}
                onChange={(e) => setFormData({ ...formData, affinity: Number.parseInt(e.target.value) })}
                className="w-full h-2 bg-accent rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>-100 敌对</span>
                <span>0 中立</span>
                <span>100 亲密</span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button type="submit">{character ? "保存修改" : "创建人物"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
