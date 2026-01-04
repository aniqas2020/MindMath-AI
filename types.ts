
export interface MathStep {
  title: string;
  explanation: string;
  expression: string;
}

export interface MathSolution {
  topic: string;
  detectedProblem: string;
  hint: string;
  steps: MathStep[];
  finalAnswer: string;
  graphData?: { x: number; y: number }[];
}

export enum InputMode {
  TEXT = 'text',
  IMAGE = 'image'
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  problem: string;
  solution: MathSolution;
}
