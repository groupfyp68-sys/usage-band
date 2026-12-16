export type Limit = { label: string; percent: number; resetsAt?: string }
export type Usage = { limits: Limit[] }

declare module 'claude-code' {
  interface PluginState {
    'usage-band': { usage: Usage | null }
  }
}
