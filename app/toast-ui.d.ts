declare module '@toast-ui/editor' {
  export interface EditorOptions {
    el: HTMLElement
    initialValue?: string
    initialEditType?: 'markdown' | 'wysiwyg'
    previewStyle?: 'tab' | 'vertical'
    height?: string
    language?: string
    theme?: string
    toolbarItems?: (string | string[])[]
    hideModeSwitch?: boolean
    usageStatistics?: boolean
    hooks?: {
      addImageBlobHook?: (blob: Blob, callback: (url: string, altText: string) => void) => false | void
      [key: string]: any
    }
    placeholder?: string
    initialSelectionRange?: {
      start: number
      end: number
    }
    autocomplete?: boolean
    withCredentials?: boolean
  }

  export interface Editor {
    getMarkdown(): string
    getHTML(): string
    getSelectedText(): string
    setMarkdown(markdown: string, cursorToEnd?: boolean): void
    setHTML(html: string, cursorToEnd?: boolean): void
    setSelection(start: number, end: number): void
    getSelection(): string
    getRange(): [number, number]
    insertText(text: string): void
    addWidget(node: Node, style: string, pos?: number): void
    removeWidget(): void
    addCommand(key: string, func: (...args: any[]) => boolean): void
    exec(key: string, ...args: any[]): void
    focus(): void
    blur(): void
    isFocused(): boolean
    getRootElement(): HTMLElement
    on(eventName: string, handler: (...args: any[]) => void): void
    off(eventName: string, handler?: (...args: any[]) => void): void
    destroy(): void
  }

  export default class ToastUIEditor {
    constructor(options: EditorOptions)
  }
}