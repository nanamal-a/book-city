import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  override state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  override render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="min-h-screen bg-paper text-ink font-serif-jp flex flex-col items-center justify-center gap-6 px-6 text-center">
        <p>ページを読み込めませんでした。通信環境を確認して、もう一度お試しください。</p>
        <div className="flex gap-4 text-sm">
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-gold text-white rounded-lg hover:bg-amber-600 transition-colors"
          >
            再読み込み
          </button>
          <a href="/" className="px-6 py-3 border border-ink/20 rounded-lg hover:bg-ink/5 transition-colors">
            Libraryに戻る
          </a>
        </div>
      </div>
    )
  }
}
