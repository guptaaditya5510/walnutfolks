export interface ChartData {
  id: string
  name: string
  data: number[]
  labels: string[]
}

export interface UserData {
  email: string
  chartData: Record<string, number[]>
  updatedAt: string
}

