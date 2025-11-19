import React, { useState, useEffect } from 'react';
import InputForm from './components/InputForm';
import LessonOutput from './components/LessonOutput';
import { generateLessonScript } from './services/geminiService';
import { saveHistoryItem, getHistory, deleteHistoryItem, clearAllHistory } from './services/storageService';
import { LessonPlan, LessonRequest, LoadingState, HistoryItem, FullScript } from './types';
import { Presentation, Clock, Trash2, X, ChevronRight, History, Mic } from 'lucide-react';

const App: React.FC = () => {
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [lessonPlan, setLessonPlan] = useState<LessonPlan | null>(null);
  const [fullScript, setFullScript] = useState<FullScript | null>(null);
  const [currentRequest, setCurrentRequest] = useState<LessonRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentId, setCurrentId] = useState<string | null>(null);

  // History UI state
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);

  // Load history on mount
  useEffect(() => {
    const saved = getHistory();
    setHistoryItems(saved);
    
    // Optionally load the most recent item if no current session
    if (saved.length > 0 && !currentId) {
      // We don't auto-load to keep the "New" state clean, but we could.
    }
  }, []);

  const handleGenerate = async (request: LessonRequest) => {
    setLoadingState(LoadingState.LOADING);
    setError(null);
    setLessonPlan(null);
    setFullScript(null);
    setCurrentRequest(request);
    setCurrentId(null); // New session

    try {
      const plan = await generateLessonScript(request);
      
      // Generate a new ID for this session
      const newId = crypto.randomUUID();
      const newItem: HistoryItem = {
        id: newId,
        timestamp: Date.now(),
        request: request,
        plan: plan,
        script: null
      };

      // Save to history immediately
      const updatedHistory = saveHistoryItem(newItem);
      setHistoryItems(updatedHistory);
      
      setLessonPlan(plan);
      setCurrentId(newId);
      setLoadingState(LoadingState.SUCCESS);
    } catch (err) {
      console.error(err);
      setError("抱歉，生成方案时出现错误，请稍后重试。");
      setLoadingState(LoadingState.ERROR);
    }
  };

  const handleUpdateCurrentSession = (updatedPlan: LessonPlan, updatedScript: FullScript | null) => {
    if (!currentId || !currentRequest) return;

    const updatedItem: HistoryItem = {
      id: currentId,
      timestamp: Date.now(), // Update timestamp to show it's modified
      request: currentRequest,
      plan: updatedPlan,
      script: updatedScript
    };

    const newHistory = saveHistoryItem(updatedItem);
    setHistoryItems(newHistory);
    setLessonPlan(updatedPlan);
    setFullScript(updatedScript);
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setCurrentId(item.id);
    setCurrentRequest(item.request);
    setLessonPlan(item.plan);
    setFullScript(item.script);
    setLoadingState(LoadingState.SUCCESS);
    setIsHistoryOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newHistory = deleteHistoryItem(id);
    setHistoryItems(newHistory);
    if (currentId === id) {
      // If deleting current, reset view
      setLessonPlan(null);
      setFullScript(null);
      setCurrentRequest(null);
      setCurrentId(null);
      setLoadingState(LoadingState.IDLE);
    }
  };

  const handleClearHistory = () => {
    if (confirm("确定要清空所有历史记录吗？")) {
      clearAllHistory();
      setHistoryItems([]);
    }
  };

  const formatDate = (ts: number) => {
    return new Intl.DateTimeFormat('zh-CN', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    }).format(new Date(ts));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 font-sans text-gray-900 selection:bg-indigo-100 selection:text-indigo-900 relative overflow-x-hidden">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => {
              setLessonPlan(null);
              setLoadingState(LoadingState.IDLE);
              setCurrentId(null);
            }}
          >
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Presentation className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-600">
              ProSkill AI
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors px-3 py-2 rounded-lg hover:bg-gray-50"
            >
              <Clock className="w-5 h-5" />
              <span className="hidden sm:inline">历史记录</span>
            </button>
          </div>
        </div>
      </header>

      {/* History Sidebar Drawer */}
      <div className={`fixed inset-0 z-50 transition-opacity duration-300 ${isHistoryOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/20 backdrop-blur-sm" 
          onClick={() => setIsHistoryOpen(false)}
        ></div>
        
        {/* Sidebar */}
        <div className={`absolute right-0 top-0 h-full w-80 sm:w-96 bg-white shadow-2xl transform transition-transform duration-300 ease-out ${isHistoryOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex flex-col h-full">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-2 text-gray-800 font-bold text-lg">
                <History className="w-5 h-5" />
                生成历史
              </div>
              <button onClick={() => setIsHistoryOpen(false)} className="text-gray-400 hover:text-gray-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {historyItems.length === 0 ? (
                <div className="text-center text-gray-400 mt-10">
                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>暂无历史记录</p>
                </div>
              ) : (
                historyItems.map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => loadHistoryItem(item)}
                    className={`group relative p-4 rounded-xl border transition-all cursor-pointer hover:shadow-md ${
                      currentId === item.id 
                        ? 'bg-indigo-50 border-indigo-200' 
                        : 'bg-white border-gray-100 hover:border-indigo-100'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-gray-800 line-clamp-1 text-sm">{item.request.concept}</h4>
                      <button 
                        onClick={(e) => handleDeleteItem(e, item.id)}
                        className="text-gray-300 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-1 mb-2">
                      {item.request.scenario || '通用职场场景'}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                       <span>{formatDate(item.timestamp)}</span>
                       {item.script && (
                         <span className="bg-green-100 text-green-700 px-1.5 py-0.5 rounded flex items-center gap-1">
                           <Mic className="w-3 h-3" /> 逐字稿
                         </span>
                       )}
                    </div>
                    {currentId === item.id && (
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 text-indigo-600">
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {historyItems.length > 0 && (
              <div className="p-4 border-t border-gray-100 bg-slate-50">
                <button 
                  onClick={handleClearHistory}
                  className="w-full py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                >
                  清空历史记录
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col items-center justify-center space-y-12">
          
          {/* Hero Section text (only show if no result yet) */}
          {!lessonPlan && loadingState !== LoadingState.LOADING && (
            <div className="text-center max-w-2xl mx-auto space-y-4 mb-4 animate-fade-in-up">
              <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
                让抽象理论<br/>
                <span className="text-indigo-600">落地职场实战</span>
              </h2>
              <p className="text-lg text-gray-600">
                利用 AI 快速生成真实的办公场景案例、深度解析与行动指南。
              </p>
            </div>
          )}

          {/* Input Form */}
          <InputForm onSubmit={handleGenerate} loadingState={loadingState} />

          {/* Error Message */}
          {loadingState === LoadingState.ERROR && error && (
            <div className="w-full max-w-2xl bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 text-red-700 animate-shake">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          {/* Results */}
          {loadingState === LoadingState.SUCCESS && lessonPlan && currentRequest && (
             <LessonOutput 
                plan={lessonPlan} 
                request={currentRequest} 
                existingScript={fullScript}
                onUpdate={handleUpdateCurrentSession}
             />
          )}

        </div>
      </main>
    </div>
  );
};

export default App;