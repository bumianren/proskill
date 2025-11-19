import React, { useState, useRef, useEffect } from 'react';
import { LessonRequest, LoadingState } from '../types';
import { Briefcase, Sparkles, Search, ChevronDown, Lightbulb } from 'lucide-react';

interface InputFormProps {
  onSubmit: (data: LessonRequest) => void;
  loadingState: LoadingState;
}

const PRESET_CONCEPTS = [
  "第一性原理 (First Principles)",
  "金字塔原理 (Pyramid Principle)",
  "OKR目标管理",
  "PDCA循环",
  "SWOT分析",
  "SMART原则",
  "费曼学习法",
  "复盘 (AAR)",
  "5W2H分析法",
  "六顶思考帽",
  "向上管理",
  "结构化思维",
  "情绪智力 (EQ)",
  "最小可行性产品 (MVP)",
  "海恩法则",
  "墨菲定律",
  "设计思维 (Design Thinking)",
  "非暴力沟通"
];

const InputForm: React.FC<InputFormProps> = ({ onSubmit, loadingState }) => {
  const [concept, setConcept] = useState('');
  const [scenario, setScenario] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filter suggestions based on input
  const filteredConcepts = PRESET_CONCEPTS.filter(c =>
    c.toLowerCase().includes(concept.toLowerCase())
  );

  // Handle clicking outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (concept.trim()) {
      onSubmit({ concept, scenario });
      setShowSuggestions(false);
    }
  };

  const handleSelectConcept = (value: string) => {
    setConcept(value);
    setShowSuggestions(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const isLoading = loadingState === LoadingState.LOADING;

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-xl border border-indigo-50 relative">
      {/* Decorative background element wrapper - separated to allow dropdown overflow */}
      <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
         <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-100 rounded-full opacity-50 blur-2xl"></div>
      </div>
      
      <div className="relative z-10 p-8">
        <div className="mb-6 text-center">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-full mb-4">
            <Briefcase className="w-8 h-8 text-indigo-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">职场培训助手</h2>
          <p className="text-gray-500 mt-2 text-sm">输入复杂概念，为您生成专业的职场实战教学脚本</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div ref={dropdownRef} className="relative">
            <label htmlFor="concept" className="block text-sm font-medium text-gray-700 mb-2">
              核心概念/思维模型 <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="concept"
                type="text"
                value={concept}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setConcept(e.target.value);
                  setShowSuggestions(true);
                }}
                onKeyDown={handleKeyDown}
                placeholder="例如：第一性原理 / OKR管理 / 灰度决策 / 向上管理"
                className="w-full px-4 py-3 pr-10 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none text-gray-800 placeholder-gray-400"
                required
                autoComplete="off"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none transition-transform duration-200">
                {showSuggestions ? <ChevronDown className="w-5 h-5 opacity-50" /> : <Search className="w-5 h-5 opacity-50" />}
              </div>
            </div>

            {/* Autocomplete Dropdown */}
            {showSuggestions && (
              <div className="absolute z-20 w-full mt-2 bg-white rounded-xl shadow-2xl border border-indigo-100 max-h-64 overflow-y-auto animate-fade-in-up origin-top scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                {filteredConcepts.length > 0 ? (
                  <>
                    <div className="px-4 py-2 bg-gray-50 text-xs font-bold text-gray-400 uppercase tracking-wider sticky top-0 z-10 border-b border-gray-100">
                      {concept ? '匹配建议' : '热门概念推荐'}
                    </div>
                    {filteredConcepts.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleSelectConcept(item)}
                        className="w-full text-left px-4 py-3 hover:bg-indigo-50 text-gray-700 text-sm border-b border-gray-50 last:border-0 transition-colors flex items-center gap-3 group"
                      >
                        <div className="bg-indigo-100 p-1 rounded-md text-indigo-500 group-hover:bg-indigo-200 group-hover:text-indigo-700 transition-colors">
                           <Lightbulb className="w-3.5 h-3.5" />
                        </div>
                        {item}
                      </button>
                    ))}
                  </>
                ) : (
                  <div className="px-4 py-4 text-gray-400 text-sm text-center italic">
                    按回车键使用自定义概念："{concept}"
                  </div>
                )}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="scenario" className="block text-sm font-medium text-gray-700 mb-2">
              特定行业/场景 (可选)
            </label>
            <textarea
              id="scenario"
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              placeholder="例如：互联网大厂的跨部门撕逼、传统制造业的转型阵痛、销售团队的业绩压力..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none text-gray-800 placeholder-gray-400 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !concept.trim()}
            className={`w-full py-3.5 px-6 rounded-xl text-white font-semibold shadow-lg transition-all flex items-center justify-center gap-2
              ${isLoading || !concept.trim() 
                ? 'bg-gray-400 cursor-not-allowed opacity-70' 
                : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200 hover:-translate-y-0.5 active:translate-y-0'
              }`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                正在生成方案...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                生成培训脚本
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default InputForm;