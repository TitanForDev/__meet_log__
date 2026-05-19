import { useState } from "react";
import { 
  FileText, 
  Send, 
  Copy, 
  Check, 
  RefreshCcw, 
  Languages, 
  Sparkles,
  ClipboardList
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { cn } from "./lib/utils";

export default function App() {
  const [content, setContent] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!content.trim()) {
      setError("請輸入會議逐字稿或筆記");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data.result);
      } else {
        setError(data.error || "生成失敗");
      }
    } catch (err) {
      setError("連線錯誤，請檢查網路狀態");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-screen w-full flex flex-col bg-[#F1F5F9] font-sans text-slate-900 overflow-hidden selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0 shadow-sm z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <Sparkles size={22} fill="currentColor" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-bold tracking-tight text-slate-800 leading-none">AI 會議記錄助手</h1>
            <span className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mt-1">Intelligent Meeting Minutes & Translation</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-semibold text-slate-500">Gemini 1.5 Pro 已連線</span>
          </div>
          <div className="w-10 h-10 rounded-full border-2 border-slate-100 p-0.5">
            <div className="w-full h-full rounded-full bg-slate-200 flex items-center justify-center text-slate-400">
              <ClipboardList size={18} />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow flex p-6 gap-6 overflow-hidden">
        {/* Input Section */}
        <section className="w-1/2 flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 text-indigo-600">
              <ClipboardList size={16} />
              <h2 className="text-xs font-bold uppercase tracking-widest">會議逐字稿輸入區</h2>
            </div>
            <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-medium">
              字數：{content.length}
            </span>
          </div>

          <div className="flex-grow bg-white border border-slate-200 rounded-2xl shadow-inner overflow-hidden flex flex-col group focus-within:border-indigo-300 transition-colors">
            <textarea
              id="meeting-transcript"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="請在此貼上您的會議逐字稿、錄音摘要或重點筆記..."
              className="flex-grow w-full p-6 text-sm leading-relaxed text-slate-600 bg-transparent focus:outline-none resize-none font-mono scrollbar-thin"
              spellCheck="false"
            />
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-[10px] text-slate-400 font-medium tracking-wide italic">系統指令：專業會議秘書 (正式繁體中文)</span>
                <span className="text-[10px] bg-slate-200 text-slate-500 px-2 py-0.5 rounded font-bold uppercase tracking-tighter">
                  {content.length > 0 ? `${content.length} CHARS` : "EMPTY"}
                </span>
              </div>
              <div className="flex gap-2 items-center">
                {error && (
                  <span className="text-[10px] text-red-500 font-bold flex items-center gap-1 animate-pulse">
                    <RefreshCcw size={10} /> {error}
                  </span>
                )}
                <button 
                  onClick={() => setContent("")}
                  disabled={!content}
                  className="p-1.5 rounded bg-white border border-slate-200 text-slate-400 hover:text-red-500 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  title="清空內容"
                >
                  <RefreshCcw size={14} />
                </button>
              </div>
            </div>
          </div>

          <button
            id="generate-button"
            onClick={handleGenerate}
            disabled={loading}
            className={cn(
              "h-14 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-indigo-100 transition-all active:scale-[0.98]",
              loading && "opacity-50 cursor-not-allowed grayscale"
            )}
          >
            {loading ? (
              <>
                <RefreshCcw size={20} className="animate-spin" />
                <span>正在深度分析中...</span>
              </>
            ) : (
              <>
                <span>開始生成總結與翻譯</span>
                <Languages size={18} />
              </>
            )}
          </button>
        </section>

        {/* Output Section */}
        <section className="w-1/2 flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 text-emerald-600">
              <Sparkles size={16} />
              <h2 className="text-xs font-bold uppercase tracking-widest">AI 智慧處理結果</h2>
            </div>
            {result && (
              <button
                id="copy-button"
                onClick={handleCopy}
                className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 shadow-sm transition-all"
              >
                {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                <span>{copied ? "已複製" : "複製結果"}</span>
              </button>
            )}
          </div>

          <div className="flex-grow bg-white border border-slate-200 rounded-2xl shadow-sm p-8 overflow-hidden flex flex-col relative">
            <div id="output-area" className="flex-grow overflow-y-auto pr-2 scrollbar-thin">
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center h-full gap-4 text-slate-300"
                  >
                    <div className="w-12 h-12 border-4 border-indigo-50 border-t-indigo-600 rounded-full animate-spin" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Processing Narrative</p>
                  </motion.div>
                ) : result ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="prose prose-slate prose-sm max-w-none prose-headings:text-slate-800 prose-strong:text-indigo-600 prose-li:text-slate-600"
                  >
                    <ReactMarkdown>{result}</ReactMarkdown>
                    <div className="mt-8 pt-4 border-t border-slate-100 flex justify-between items-center opacity-60">
                      <div className="flex gap-2">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[9px] font-bold">MT-TRANSLATE-OFF</span>
                        <span className="px-2 py-0.5 bg-indigo-100 text-indigo-600 rounded text-[9px] font-bold">SUMMARIZER-V1</span>
                      </div>
                      <p className="text-[9px] text-slate-400">AI 生成內容僅供參考</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center h-full gap-4 text-slate-200 py-20"
                  >
                    <Send size={48} className="opacity-20" />
                    <p className="text-xs font-bold uppercase tracking-widest">等待資料輸入</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Decorative background gradients */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/20 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-50/20 rounded-full blur-2xl -ml-16 -mb-16 pointer-events-none" />
          </div>
        </section>
      </main>
    </div>
  );
}

