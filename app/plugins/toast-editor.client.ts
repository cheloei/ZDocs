import Editor from '@toast-ui/editor'
import '@toast-ui/editor/dist/toastui-editor.css'

export default defineNuxtPlugin(() => {
  return {
    provide: {
      createToastEditor: (options: any) => {
        return new Editor({
          height: '400px',
          initialEditType: 'markdown',
          previewStyle: 'vertical',
          usageStatistics: false,
          plugins: [],
          ...options
        })
      }
    }
  }
})