"use client"

import { useState, useEffect, useCallback } from "react"
import type { AppData, Character, WorldEntry, StoryState, PastStorySum } from "@/lib/types"
import {
  loadData,
  saveData,
  getInitialData,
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
} from "@/lib/storage"

export function useAppData() {
  const [data, setData] = useState<AppData>(getInitialData)
  const [isLoaded, setIsLoaded] = useState(false)

  // 初始化加载数据
  useEffect(() => {
    const loaded = loadData()
    setData(loaded)
    setIsLoaded(true)
  }, [])

  // 数据变化时自动保存
  useEffect(() => {
    if (isLoaded) {
      saveData(data)
    }
  }, [data, isLoaded])

  const reloadData = useCallback(() => {
    const loaded = loadData()
    setData(loaded)
  }, [])

  // Character 操作
  const handleAddCharacter = useCallback((character: Omit<Character, "id" | "createdAt" | "updatedAt">) => {
    setData((prev) => addCharacter(prev, character))
  }, [])

  const handleUpdateCharacter = useCallback((id: string, updates: Partial<Character>) => {
    setData((prev) => updateCharacter(prev, id, updates))
  }, [])

  const handleDeleteCharacter = useCallback((id: string) => {
    setData((prev) => deleteCharacter(prev, id))
  }, [])

  // WorldEntry 操作
  const handleAddWorldEntry = useCallback((entry: Omit<WorldEntry, "id" | "createdAt" | "updatedAt">) => {
    setData((prev) => addWorldEntry(prev, entry))
  }, [])

  const handleUpdateWorldEntry = useCallback((id: string, updates: Partial<WorldEntry>) => {
    setData((prev) => updateWorldEntry(prev, id, updates))
  }, [])

  const handleDeleteWorldEntry = useCallback((id: string) => {
    setData((prev) => deleteWorldEntry(prev, id))
  }, [])

  // StoryState 操作
  const handleAddStoryState = useCallback((state: Omit<StoryState, "id" | "createdAt" | "updatedAt">) => {
    setData((prev) => addStoryState(prev, state))
  }, [])

  const handleUpdateStoryState = useCallback((id: string, updates: Partial<StoryState>) => {
    setData((prev) => updateStoryState(prev, id, updates))
  }, [])

  const handleDeleteStoryState = useCallback((id: string) => {
    setData((prev) => deleteStoryState(prev, id))
  }, [])

  // PastStorySum 操作
  const handleAddPastStorySum = useCallback((sum: Omit<PastStorySum, "id" | "createdAt" | "updatedAt">) => {
    setData((prev) => addPastStorySum(prev, sum))
  }, [])

  const handleUpdatePastStorySum = useCallback((id: string, updates: Partial<PastStorySum>) => {
    setData((prev) => updatePastStorySum(prev, id, updates))
  }, [])

  const handleDeletePastStorySum = useCallback((id: string) => {
    setData((prev) => deletePastStorySum(prev, id))
  }, [])

  return {
    data,
    isLoaded,
    reloadData,
    // Character
    addCharacter: handleAddCharacter,
    updateCharacter: handleUpdateCharacter,
    deleteCharacter: handleDeleteCharacter,
    // WorldEntry
    addWorldEntry: handleAddWorldEntry,
    updateWorldEntry: handleUpdateWorldEntry,
    deleteWorldEntry: handleDeleteWorldEntry,
    // StoryState
    addStoryState: handleAddStoryState,
    updateStoryState: handleUpdateStoryState,
    deleteStoryState: handleDeleteStoryState,
    // PastStorySum
    addPastStorySum: handleAddPastStorySum,
    updatePastStorySum: handleUpdatePastStorySum,
    deletePastStorySum: handleDeletePastStorySum,
  }
}
