export type Minutes = number

declare module 'claude-code' {
  interface PluginState {
    'pausa-activa': { isDue: boolean; message: number }
  }
}
