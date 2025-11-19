export interface ConceptAnalysis {
  what: string;      // 1. 是什么：概念定义
  how: string;       // 2. 怎么做：实操工具/方法
  todo: string[];    // 3. Todo list：行动计划
}

export interface LessonPlan {
  storyTitle: string;
  storyContent: string;
  conceptAnalysis: ConceptAnalysis; // Replaced simple string with structured object
  discussionPoints: string[];
}

export interface ScriptSection {
  sectionTitle: string;
  content: string;
  duration: string; // Estimated duration, e.g., "1分钟"
  visualCue?: string; // Suggestion for slides/visuals
}

export interface FullScript {
  title: string;
  sections: ScriptSection[];
}

export interface LessonRequest {
  concept: string;
  scenario?: string;
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  request: LessonRequest;
  plan: LessonPlan;
  script: FullScript | null;
}