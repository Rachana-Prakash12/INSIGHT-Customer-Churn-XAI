import React from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("INSIGHT Crash Intercepted by ErrorBoundary:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    try {
      localStorage.removeItem("insight_active_customer");
    } catch (e) {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.inline) {
        return (
          <div className="p-6 bg-slate-900/90 border border-rose-500/30 rounded-2xl text-center space-y-3 font-mono">
            <div className="inline-flex p-3 rounded-full bg-rose-500/10 text-rose-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-white">Component Inspection Safeguard Active</h3>
            <div className="p-3 rounded-lg bg-black/60 border border-slate-800 text-rose-300 text-xs max-w-md mx-auto overflow-x-auto text-left">
              {this.state.error?.toString() || "Recoverable rendering variance detected."}
            </div>
            <button
              type="button"
              onClick={this.handleReset}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset & Reload</span>
            </button>
          </div>
        );
      }

      return (
        <div className="min-h-screen bg-[#070B14] flex flex-col items-center justify-center p-6 text-slate-100 font-mono">
          <div className="max-w-xl w-full bg-slate-900 border border-rose-500/30 p-8 rounded-2xl shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="text-lg font-bold">Diagnostic Terminal Exception</h2>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              The dashboard encountered a data rendering exception while parsing live telemetry. The crash was safely isolated to protect session state.
            </p>
            <div className="p-3 rounded-lg bg-black/60 border border-slate-800 text-rose-300 text-xs overflow-x-auto font-mono">
              {this.state.error?.toString() || "Unknown rendering exception"}
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-black font-semibold text-xs transition-all cursor-pointer shadow-lg shadow-cyan-950/50"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Reload Console
              </button>
              <a
                href="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-all border border-slate-700"
              >
                <Home className="w-3.5 h-3.5" /> Return to Root Dashboard
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
