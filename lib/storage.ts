import type { AppData, Character, WorldEntry, StoryState, PastStorySum, ApiConfig } from "./types"

const STORAGE_KEY = "story-engine-data"
const API_CONFIG_KEY = "story-engine-api-config"

// 获取初始数据
export function getInitialData(): AppData {
  return {
    characters: [],
    worldEntries: [],
    storyStates: [],
    pastStorySums: [], // 添加初始空数组
  }
}

// 从 LocalStorage 加载数据
export function loadData(): AppData {
  if (typeof window === "undefined") return getInitialData()

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored) as AppData
    }
  } catch (error) {
    console.error("Failed to load data from localStorage:", error)
  }
  return getInitialData()
}

// 保存数据到 LocalStorage
export function saveData(data: AppData): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error("Failed to save data to localStorage:", error)
  }
}

// 生成唯一ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// Character 操作
export function addCharacter(data: AppData, character: Omit<Character, "id" | "createdAt" | "updatedAt">): AppData {
  const now = Date.now()
  const newCharacter: Character = {
    ...character,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  }
  return { ...data, characters: [...data.characters, newCharacter] }
}

export function updateCharacter(data: AppData, id: string, updates: Partial<Character>): AppData {
  return {
    ...data,
    characters: data.characters.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c)),
  }
}

export function deleteCharacter(data: AppData, id: string): AppData {
  return { ...data, characters: data.characters.filter((c) => c.id !== id) }
}

// WorldEntry 操作
export function addWorldEntry(data: AppData, entry: Omit<WorldEntry, "id" | "createdAt" | "updatedAt">): AppData {
  const now = Date.now()
  const newEntry: WorldEntry = {
    ...entry,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  }
  return { ...data, worldEntries: [...data.worldEntries, newEntry] }
}

export function updateWorldEntry(data: AppData, id: string, updates: Partial<WorldEntry>): AppData {
  return {
    ...data,
    worldEntries: data.worldEntries.map((e) => (e.id === id ? { ...e, ...updates, updatedAt: Date.now() } : e)),
  }
}

export function deleteWorldEntry(data: AppData, id: string): AppData {
  return { ...data, worldEntries: data.worldEntries.filter((e) => e.id !== id) }
}

// StoryState 操作
export function addStoryState(data: AppData, state: Omit<StoryState, "id" | "createdAt" | "updatedAt">): AppData {
  const now = Date.now()
  const newState: StoryState = {
    ...state,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  }
  return { ...data, storyStates: [...data.storyStates, newState] }
}

export function updateStoryState(data: AppData, id: string, updates: Partial<StoryState>): AppData {
  return {
    ...data,
    storyStates: data.storyStates.map((s) => (s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s)),
  }
}

export function deleteStoryState(data: AppData, id: string): AppData {
  return { ...data, storyStates: data.storyStates.filter((s) => s.id !== id) }
}

export function addPastStorySum(data: AppData, sum: Omit<PastStorySum, "id" | "createdAt" | "updatedAt">): AppData {
  const now = Date.now()
  const newSum: PastStorySum = {
    ...sum,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  }
  return { ...data, pastStorySums: [...(data.pastStorySums || []), newSum] }
}

export function updatePastStorySum(data: AppData, id: string, updates: Partial<PastStorySum>): AppData {
  return {
    ...data,
    pastStorySums: (data.pastStorySums || []).map((s) =>
      s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s,
    ),
  }
}

export function deletePastStorySum(data: AppData, id: string): AppData {
  return { ...data, pastStorySums: (data.pastStorySums || []).filter((s) => s.id !== id) }
}

export function loadApiConfig(): ApiConfig {
  if (typeof window === "undefined") {
    return { apiKey: "", baseUrl: "https://api.openai.com/v1", model: "gpt-4" }
  }

  try {
    const stored = localStorage.getItem(API_CONFIG_KEY)
    if (stored) {
      return JSON.parse(stored) as ApiConfig
    }
  } catch (error) {
    console.error("Failed to load API config:", error)
  }
  return { apiKey: "", baseUrl: "https://api.openai.com/v1", model: "gpt-4" }
}

export function saveApiConfig(config: ApiConfig): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(API_CONFIG_KEY, JSON.stringify(config))
  } catch (error) {
    console.error("Failed to save API config:", error)
  }
}

export function exportAllData(): string {
  const data = loadData()
  return JSON.stringify(data, null, 2)
}

export function importData(jsonString: string): AppData {
  const data = JSON.parse(jsonString) as AppData
  saveData(data)
  return data
}

export function clearAllData(): void {
  saveData(getInitialData())
}
