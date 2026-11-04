declare module '*.vue' {
  import { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// 播放视频的类
declare class Jessibuca {
  constructor(arg: any)
  play(url: string): void
  close(): void
  destroy(): void
  on(event: string, callback: (...args: any[]) => void): void
}
