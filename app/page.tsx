"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { WorldCharsPage } from "@/components/pages/world-chars-page"
import { StoryStatePage } from "@/components/pages/story-state-page"
import { SimulationPage } from "@/components/pages/simulation-page"
import { SettingsPage } from "@/components/pages/settings-page"
import { useAppData } from "@/hooks/use-app-data"
import { loadApiConfig } from "@/lib/storage"

export type TabType = "world-chars" | "story-state" | "simulation" | "settings"

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("world-chars")
  const {
    data,
    isLoaded,
    reloadData,
    addCharacter,
    updateCharacter,
    deleteCharacter,
    addWorldEntry,
    updateWorldEntry,
    deleteWorldEntry,
    addStoryState,
    updateStoryState,
    deleteStoryState,
    addPastStorySum,
    updatePastStorySum,
    deletePastStorySum,
  } = useAppData()

  const apiConfig = loadApiConfig()

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 overflow-auto">
        {activeTab === "world-chars" && (
          <WorldCharsPage
            data={data}
            onAddCharacter={addCharacter}
            onUpdateCharacter={updateCharacter}
            onDeleteCharacter={deleteCharacter}
            onAddWorldEntry={addWorldEntry}
            onUpdateWorldEntry={updateWorldEntry}
            onDeleteWorldEntry={deleteWorldEntry}
            onAddStoryState={addStoryState}
            onUpdateStoryState={updateStoryState}
            onDeleteStoryState={deleteStoryState}
            onAddPastStorySum={addPastStorySum}
            onUpdatePastStorySum={updatePastStorySum}
            onDeletePastStorySum={deletePastStorySum}
          />
        )}
        {activeTab === "story-state" && <StoryStatePage data={data} apiConfig={apiConfig} />}
        {activeTab === "simulation" && <SimulationPage data={data} apiConfig={apiConfig} />}
        {activeTab === "settings" && <SettingsPage onDataImport={reloadData} />}
      </main>
    </div>
  )
}
