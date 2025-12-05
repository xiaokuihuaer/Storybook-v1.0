"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Users, Globe, BookMarked, Trash2, Edit, Heart, History } from "lucide-react"
import type { AppData, Character, WorldEntry, StoryState, PastStorySum } from "@/lib/types"
import { CharacterModal } from "@/components/modals/character-modal"
import { WorldEntryModal } from "@/components/modals/world-entry-modal"
import { StoryStateModal } from "@/components/modals/story-state-modal"
import { PastStorySumModal } from "@/components/modals/past-story-sum-modal"

interface WorldCharsPageProps {
  data: AppData
  onAddCharacter: (character: Omit<Character, "id" | "createdAt" | "updatedAt">) => void
  onUpdateCharacter: (id: string, updates: Partial<Character>) => void
  onDeleteCharacter: (id: string) => void
  onAddWorldEntry: (entry: Omit<WorldEntry, "id" | "createdAt" | "updatedAt">) => void
  onUpdateWorldEntry: (id: string, updates: Partial<WorldEntry>) => void
  onDeleteWorldEntry: (id: string) => void
  onAddStoryState: (state: Omit<StoryState, "id" | "createdAt" | "updatedAt">) => void
  onUpdateStoryState: (id: string, updates: Partial<StoryState>) => void
  onDeleteStoryState: (id: string) => void
  onAddPastStorySum: (sum: Omit<PastStorySum, "id" | "createdAt" | "updatedAt">) => void
  onUpdatePastStorySum: (id: string, updates: Partial<PastStorySum>) => void
  onDeletePastStorySum: (id: string) => void
}

export function WorldCharsPage({
  data,
  onAddCharacter,
  onUpdateCharacter,
  onDeleteCharacter,
  onAddWorldEntry,
  onUpdateWorldEntry,
  onDeleteWorldEntry,
  onAddStoryState,
  onUpdateStoryState,
  onDeleteStoryState,
  onAddPastStorySum,
  onUpdatePastStorySum,
  onDeletePastStorySum,
}: WorldCharsPageProps) {
  const [characterModalOpen, setCharacterModalOpen] = useState(false)
  const [worldEntryModalOpen, setWorldEntryModalOpen] = useState(false)
  const [storyStateModalOpen, setStoryStateModalOpen] = useState(false)
  const [pastStorySumModalOpen, setPastStorySumModalOpen] = useState(false)

  const [editingCharacter, setEditingCharacter] = useState<Character | null>(null)
  const [editingWorldEntry, setEditingWorldEntry] = useState<WorldEntry | null>(null)
  const [editingStoryState, setEditingStoryState] = useState<StoryState | null>(null)
  const [editingPastStorySum, setEditingPastStorySum] = useState<PastStorySum | null>(null)

  const handleSaveCharacter = (character: Omit<Character, "id" | "createdAt" | "updatedAt">) => {
    if (editingCharacter) {
      onUpdateCharacter(editingCharacter.id, character)
    } else {
      onAddCharacter(character)
    }
    setEditingCharacter(null)
  }

  const handleSaveWorldEntry = (entry: Omit<WorldEntry, "id" | "createdAt" | "updatedAt">) => {
    if (editingWorldEntry) {
      onUpdateWorldEntry(editingWorldEntry.id, entry)
    } else {
      onAddWorldEntry(entry)
    }
    setEditingWorldEntry(null)
  }

  const handleSaveStoryState = (state: Omit<StoryState, "id" | "createdAt" | "updatedAt">) => {
    if (editingStoryState) {
      onUpdateStoryState(editingStoryState.id, state)
    } else {
      onAddStoryState(state)
    }
    setEditingStoryState(null)
  }

  const handleSavePastStorySum = (sum: Omit<PastStorySum, "id" | "createdAt" | "updatedAt">) => {
    if (editingPastStorySum) {
      onUpdatePastStorySum(editingPastStorySum.id, sum)
    } else {
      onAddPastStorySum(sum)
    }
    setEditingPastStorySum(null)
  }

  const pastStorySums = data.pastStorySums || []

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-foreground">设定管理</h2>
        <p className="text-muted-foreground mt-1">录入和管理世界观、人物设定与剧情状态</p>
      </div>

      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-muted-foreground" />
            <h3 className="text-lg font-medium">人物档案</h3>
            <span className="text-sm text-muted-foreground">({data.characters.length})</span>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setEditingCharacter(null)
              setCharacterModalOpen(true)
            }}
          >
            <Plus className="w-4 h-4 mr-1" />
            添加人物
          </Button>
        </div>

        {data.characters.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center text-muted-foreground">
              暂无人物，点击"添加人物"创建第一个角色
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.characters.map((character) => (
              <Card key={character.id} className="group">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">{character.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{character.identity}</p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => {
                          setEditingCharacter(character)
                          setCharacterModalOpen(true)
                        }}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => onDeleteCharacter(character.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p className="text-muted-foreground line-clamp-2">{character.appearance}</p>
                  {character.currentState && (
                    <p className="text-yellow-500/80 text-xs">状态: {character.currentState}</p>
                  )}
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Heart className="w-3 h-3" />
                    <span>好感度: {character.affinity}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-muted-foreground" />
            <h3 className="text-lg font-medium">世界设定</h3>
            <span className="text-sm text-muted-foreground">({data.worldEntries.length})</span>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setEditingWorldEntry(null)
              setWorldEntryModalOpen(true)
            }}
          >
            <Plus className="w-4 h-4 mr-1" />
            添加设定
          </Button>
        </div>

        {data.worldEntries.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center text-muted-foreground">
              暂无世界设定，点击"添加设定"创建第一条世界观
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.worldEntries.map((entry) => (
              <Card key={entry.id} className="group">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base">{entry.title}</CardTitle>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => {
                          setEditingWorldEntry(entry)
                          setWorldEntryModalOpen(true)
                        }}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => onDeleteWorldEntry(entry.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3">{entry.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-muted-foreground" />
            <h3 className="text-lg font-medium">剧情状态</h3>
            <span className="text-sm text-muted-foreground">({data.storyStates.length})</span>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setEditingStoryState(null)
              setStoryStateModalOpen(true)
            }}
          >
            <Plus className="w-4 h-4 mr-1" />
            添加剧情
          </Button>
        </div>

        {data.storyStates.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center text-muted-foreground">
              暂无剧情状态，点击"添加剧情"记录当前进度
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {data.storyStates.map((state) => (
              <Card key={state.id} className="group">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">{state.currentTime}</CardTitle>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => {
                          setEditingStoryState(state)
                          setStoryStateModalOpen(true)
                        }}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => onDeleteStoryState(state.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{state.situationSummary}</p>
                  {state.recentEvents.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">关键事件:</p>
                      <ul className="text-sm space-y-1">
                        {state.recentEvents.map((event, index) => (
                          <li key={index} className="text-muted-foreground flex items-start gap-2">
                            <span className="text-primary">•</span>
                            {event}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-muted-foreground" />
            <h3 className="text-lg font-medium">过往剧情摘要</h3>
            <span className="text-sm text-muted-foreground">({pastStorySums.length})</span>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setEditingPastStorySum(null)
              setPastStorySumModalOpen(true)
            }}
          >
            <Plus className="w-4 h-4 mr-1" />
            添加过往剧情
          </Button>
        </div>

        {pastStorySums.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center text-muted-foreground">
              暂无过往剧情摘要，点击"添加过往剧情"记录历史剧情
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {pastStorySums.map((sum) => (
              <Card key={sum.id} className="group">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">
                        {sum.timePoint}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => {
                          setEditingPastStorySum(sum)
                          setPastStorySumModalOpen(true)
                        }}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => onDeletePastStorySum(sum.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{sum.summary}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <CharacterModal
        open={characterModalOpen}
        onOpenChange={setCharacterModalOpen}
        character={editingCharacter}
        onSave={handleSaveCharacter}
      />
      <WorldEntryModal
        open={worldEntryModalOpen}
        onOpenChange={setWorldEntryModalOpen}
        entry={editingWorldEntry}
        onSave={handleSaveWorldEntry}
      />
      <StoryStateModal
        open={storyStateModalOpen}
        onOpenChange={setStoryStateModalOpen}
        state={editingStoryState}
        onSave={handleSaveStoryState}
      />
      <PastStorySumModal
        open={pastStorySumModalOpen}
        onOpenChange={setPastStorySumModalOpen}
        pastStorySum={editingPastStorySum}
        onSave={handleSavePastStorySum}
      />
    </div>
  )
}
