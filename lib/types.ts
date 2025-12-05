// 人物数据模型
export interface Character {
  id: string
  // 基础数据
  name: string // 姓名
  appearance: string // 外貌
  identity: string // 身份/阵营
  // 核心属性
  personality: string // 核心性格与行为
  motivation: string // 核心欲望/动机/决策逻辑
  // 动态状态
  currentState: string // 当前状态（如"受伤、焦虑"）
  relationships: string // 人际关系视角（对其他关键角色的看法）
  affinity: number // 对主角好感度
  createdAt: number
  updatedAt: number
}

// 世界设定数据模型
export interface WorldEntry {
  id: string
  title: string // 标题（如"河朔三镇"）
  description: string // 详细描述
  createdAt: number
  updatedAt: number
}

// 剧情状态数据模型
export interface StoryState {
  id: string
  currentTime: string // 当前时间点
  situationSummary: string // 当前局势摘要
  recentEvents: string[] // 最近发生的关键事件列表
  createdAt: number
  updatedAt: number
}

export interface PastStorySum {
  id: string
  timePoint: string // 时间点
  summary: string // 剧情摘要
  createdAt: number
  updatedAt: number
}

// 应用全局数据
export interface AppData {
  characters: Character[]
  worldEntries: WorldEntry[]
  storyStates: StoryState[]
  pastStorySums: PastStorySum[] // 添加过往剧情摘要数组
}

// API 配置类型
export interface ApiConfig {
  apiKey: string
  baseUrl: string
  model: string
}
