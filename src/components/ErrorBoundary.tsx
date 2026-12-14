import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error caught by ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen flex items-center justify-center bg-[#FAF7F2] dark:bg-[#0D110F] text-stone-900 dark:text-stone-100 p-6"
        >
          <div className="max-w-md w-full border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141917] rounded-2xl p-6 text-center space-y-4 shadow-lg">
            <h1 className="font-editorial text-2xl font-bold">
              حدث خلل غير متوقع في التطبيق
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              نعتذر عن هذا الخطأ المؤقت. يمكنك إعادة تحميل الصفحة للاستمرار بشكل طبيعي.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-medium transition-colors"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
