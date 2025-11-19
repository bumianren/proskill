import React, { useState, useEffect } from 'react';
import { LessonPlan, LessonRequest, FullScript, ConceptAnalysis, ScriptSection } from '../types';
import { generateFullScript } from '../services/geminiService';
import { Building2, BrainCircuit, Users, Copy, Check, Mail, Send, X, Edit2, Save, RotateCcw, FileText, Mic, MonitorPlay, Lightbulb, Wrench, ListTodo, MessageCircleQuestion, ClipboardList } from 'lucide-react';

interface LessonOutputProps {
  plan: LessonPlan;
  request: LessonRequest;
  existingScript: FullScript | null;
  onUpdate: (updatedPlan: LessonPlan, updatedScript: FullScript | null) => void;
}

const LessonOutput: React.FC<LessonOutputProps> = ({ plan, request, existingScript, onUpdate }) => {
  const [copied, setCopied] = useState(false);
  const [fullCopied, setFullCopied] = useState(false);
  const [showEmailInput, setShowEmailInput] = useState(false);
  const [emailAddress, setEmailAddress] = useState('');
  
  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editablePlan, setEditablePlan] = useState<LessonPlan>(plan);
  
  // Script state
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [script, setScript] = useState<FullScript | null>(existingScript);
  const [scriptCopied, setScriptCopied] = useState(false);
  
  // Snapshot for cancel functionality
  const [scriptSnapshot, setScriptSnapshot] = useState<FullScript | null>(null);

  // Sync with props when switching history items
  useEffect(() => {
    setEditablePlan(plan);
    setScript(existingScript);
    setIsEditing(false);
    setScriptSnapshot(null);
  }, [plan, existingScript]); // Rely on ID or object reference changes

  const getFormattedText = () => {
    const requestInfo = `培训主题：${request.concept}${request.scenario ? `\n特定场景：${request.scenario}` : ''}`;

    return `
${requestInfo}

------------------------

【案例标题】${editablePlan.storyTitle}

【1. 职场情境】
${editablePlan.storyContent}

【2. 深度解析与应用】
[是什么]
${editablePlan.conceptAnalysis.what}

[怎么做 - 核心方法]
${editablePlan.conceptAnalysis.how}

[Todo List - 行动计划]
${editablePlan.conceptAnalysis.todo.map(t => `- ${t}`).join('\n')}

【3. 团队研讨】
${editablePlan.discussionPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}

(由 ProSkill AI 生成)
    `.trim();
  };

  const getFormattedScript = () => {
    if (!script) return '';
    return script.sections.map(s => `[${s.sectionTitle} - ${s.duration}]\n(画面：${s.visualCue || '无'})\n\n${s.content}`).join('\n\n------------------\n\n');
  };

  const getFullMarkdown = () => {
    const requestPart = `
# 培训方案：${editablePlan.storyTitle}

## 基本信息
- **核心概念**: ${request.concept}
- **设定场景**: ${request.scenario || '无特定限制'}
`.trim();

    const lessonPart = `
## 课程大纲

### 1. 职场情境
${editablePlan.storyContent}

### 2. 深度解析

#### 是什么
${editablePlan.conceptAnalysis.what}

#### 怎么做
${editablePlan.conceptAnalysis.how}

#### 行动清单
${editablePlan.conceptAnalysis.todo.map(t => `- ${t}`).join('\n')}

### 3. 团队研讨
${editablePlan.discussionPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}
`.trim();

    let scriptPart = '';
    if (script) {
      scriptPart = `
---

## 课程逐字稿：${script.title}

${script.sections.map(s => `
### ${s.sectionTitle} (${s.duration})
> **画面建议**：${s.visualCue || '无'}

${s.content}
`).join('\n\n')}
`.trim();
    }

    return `${requestPart}\n\n---\n\n${lessonPart}${script ? '\n\n' + scriptPart : ''}`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getFormattedText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyScript = () => {
    navigator.clipboard.writeText(getFormattedScript());
    setScriptCopied(true);
    setTimeout(() => setScriptCopied(false), 2000);
  };

  const handleCopyFullMarkdown = () => {
    navigator.clipboard.writeText(getFullMarkdown());
    setFullCopied(true);
    setTimeout(() => setFullCopied(false), 2000);
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailAddress) return;

    const subject = `[培训方案] ${editablePlan.storyTitle}`;
    const body = getFormattedText();
    
    window.location.href = `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setShowEmailInput(false);
  };

  const handleUpdateField = (field: keyof LessonPlan, value: string) => {
    setEditablePlan(prev => ({ ...prev, [field]: value }));
  };

  const handleUpdateAnalysis = (field: keyof ConceptAnalysis, value: string | string[]) => {
    setEditablePlan(prev => ({
      ...prev,
      conceptAnalysis: {
        ...prev.conceptAnalysis,
        [field]: value
      }
    }));
  };

  const handleUpdateTodo = (index: number, value: string) => {
    const newTodos = [...editablePlan.conceptAnalysis.todo];
    newTodos[index] = value;
    handleUpdateAnalysis('todo', newTodos);
  };

  const handleUpdatePoint = (index: number, value: string) => {
    const newPoints = [...editablePlan.discussionPoints];
    newPoints[index] = value;
    setEditablePlan(prev => ({ ...prev, discussionPoints: newPoints }));
  };

  // Script Editing Handlers
  const handleUpdateScriptTitle = (value: string) => {
    if (!script) return;
    setScript({ ...script, title: value });
  };

  const handleUpdateScriptSection = (index: number, field: keyof ScriptSection, value: string) => {
    if (!script) return;
    const newSections = [...script.sections];
    newSections[index] = { ...newSections[index], [field]: value };
    setScript({ ...script, sections: newSections });
  };

  const handleStartEdit = () => {
    // Snapshot current script state if it exists
    if (script) {
      setScriptSnapshot(JSON.parse(JSON.stringify(script)));
    }
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setEditablePlan(plan); // Revert lesson plan
    if (scriptSnapshot) {
      setScript(scriptSnapshot); // Revert script
    } else {
      setScript(existingScript);
    }
    setIsEditing(false);
  };

  const saveChanges = () => {
    setIsEditing(false);
    // Notify parent to persist changes to storage
    onUpdate(editablePlan, script);
  };

  const handleGenerateScript = async () => {
    setIsGeneratingScript(true);
    try {
      // Use the editablePlan so user modifications are included
      const fullScript = await generateFullScript(editablePlan);
      setScript(fullScript);
      
      // Auto-save the generated script to history
      onUpdate(editablePlan, fullScript);

      // Smooth scroll to bottom
      setTimeout(() => {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      }, 100);
    } catch (error) {
      console.error("Failed to generate script", error);
      alert("生成逐字稿失败，请稍后重试。");
    } finally {
      setIsGeneratingScript(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-10 space-y-8 animate-fade-in pb-20">
      
      {/* Control Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-end sm:items-center px-2 gap-4">
        <h3 className="text-xl font-bold text-gray-800">生成的培训方案</h3>
        
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
          {isEditing ? (
            <>
              <button 
                onClick={cancelEdit}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-red-600 transition-colors bg-white border border-gray-200 hover:border-red-200 px-3 py-1.5 rounded-lg shadow-sm"
              >
                <RotateCcw className="w-4 h-4" />
                取消修改
              </button>
              <button 
                onClick={saveChanges}
                className="flex items-center gap-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 transition-colors px-4 py-1.5 rounded-lg shadow-sm"
              >
                <Save className="w-4 h-4" />
                保存内容
              </button>
            </>
          ) : (
            <>
               {!showEmailInput && (
                <button 
                  onClick={handleStartEdit}
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors bg-white border border-gray-200 hover:border-indigo-200 px-3 py-1.5 rounded-lg shadow-sm"
                >
                  <Edit2 className="w-4 h-4" />
                  修改内容
                </button>
              )}

              {showEmailInput ? (
                <form onSubmit={handleSendEmail} className="flex items-center gap-2 bg-white p-1 rounded-lg border border-indigo-200 shadow-sm animate-fade-in">
                  <input
                    type="email"
                    placeholder="输入邮箱地址..."
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    className="px-3 py-1.5 text-sm outline-none text-gray-700 w-48 placeholder-gray-400"
                    autoFocus
                  />
                  <button 
                    type="submit"
                    disabled={!emailAddress}
                    className="p-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                    title="发送"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowEmailInput(false)}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                    title="取消"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <>
                  <button 
                    onClick={() => setShowEmailInput(true)}
                    className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors bg-white border border-gray-200 hover:border-indigo-200 px-3 py-1.5 rounded-lg shadow-sm"
                  >
                    <Mail className="w-4 h-4" />
                    发送到邮箱
                  </button>
                  <button 
                    onClick={handleCopy}
                    className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors bg-indigo-50 px-3 py-1.5 rounded-lg"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? "已复制" : "复制大纲"}
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Section 1: Story (Workplace Case) */}
      <div className={`bg-white rounded-2xl shadow-md border-l-4 border-blue-500 overflow-hidden transition-all ${isEditing ? 'ring-2 ring-blue-100' : ''}`}>
        <div className="bg-blue-50 px-6 py-4 border-b border-blue-100 flex items-center gap-3">
          <div className="p-2 bg-blue-200 rounded-lg text-blue-700">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Case Study</span>
            <div className="flex items-center gap-2">
               <h4 className="text-lg font-bold text-gray-800 whitespace-nowrap">职场情境：</h4>
               {isEditing ? (
                 <input 
                    type="text"
                    value={editablePlan.storyTitle}
                    onChange={(e) => handleUpdateField('storyTitle', e.target.value)}
                    className="w-full bg-white border border-blue-200 rounded px-2 py-1 text-lg font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300"
                 />
               ) : (
                 <h4 className="text-lg font-bold text-gray-800 truncate">{editablePlan.storyTitle}</h4>
               )}
            </div>
          </div>
        </div>
        <div className="p-6">
          {isEditing ? (
            <textarea
              value={editablePlan.storyContent}
              onChange={(e) => handleUpdateField('storyContent', e.target.value)}
              className="w-full h-48 p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 text-gray-700 leading-relaxed text-lg font-serif resize-y"
            />
          ) : (
            <div className="text-gray-700 leading-relaxed text-lg font-serif whitespace-pre-wrap">
              {editablePlan.storyContent}
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Analysis (What, How, Todo) */}
      <div className={`bg-white rounded-2xl shadow-md border-l-4 border-indigo-600 overflow-hidden transition-all ${isEditing ? 'ring-2 ring-indigo-100' : ''}`}>
        <div className="bg-indigo-50 px-6 py-4 border-b border-indigo-100 flex items-center gap-3">
          <div className="p-2 bg-indigo-200 rounded-lg text-indigo-700">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Deep Analysis</span>
            <h4 className="text-lg font-bold text-gray-800">深度解析与应用逻辑</h4>
          </div>
        </div>
        
        <div className="divide-y divide-indigo-50">
          {/* 2.1 What */}
          <div className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <h5 className="font-bold text-gray-800">是什么 (Concept)</h5>
            </div>
            {isEditing ? (
              <textarea
                value={editablePlan.conceptAnalysis.what}
                onChange={(e) => handleUpdateAnalysis('what', e.target.value)}
                className="w-full h-32 p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 text-gray-700 leading-relaxed text-lg resize-y"
                placeholder="定义核心概念..."
              />
            ) : (
              <div className="text-gray-700 leading-relaxed text-lg whitespace-pre-wrap">
                {editablePlan.conceptAnalysis.what}
              </div>
            )}
          </div>

          {/* 2.2 How */}
          <div className="p-6 bg-indigo-50/30">
            <div className="flex items-center gap-2 mb-3">
              <Wrench className="w-5 h-5 text-indigo-500" />
              <h5 className="font-bold text-gray-800">怎么做 (How-to)</h5>
            </div>
            {isEditing ? (
              <textarea
                value={editablePlan.conceptAnalysis.how}
                onChange={(e) => handleUpdateAnalysis('how', e.target.value)}
                className="w-full h-32 p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 text-gray-700 leading-relaxed text-lg resize-y"
                placeholder="具体的工具、模型或方法..."
              />
            ) : (
              <div className="text-gray-700 leading-relaxed text-lg whitespace-pre-wrap">
                {editablePlan.conceptAnalysis.how}
              </div>
            )}
          </div>

          {/* 2.3 Todo List */}
          <div className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <ListTodo className="w-5 h-5 text-green-600" />
              <h5 className="font-bold text-gray-800">行动清单 (Todo List)</h5>
            </div>
            <div className="space-y-3">
              {editablePlan.conceptAnalysis.todo.map((item, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="mt-1.5 w-4 h-4 rounded border-2 border-green-400 flex-shrink-0"></div>
                  {isEditing ? (
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => handleUpdateTodo(index, e.target.value)}
                      className="w-full p-1 border-b border-gray-300 focus:border-indigo-500 outline-none text-gray-700 text-lg bg-transparent"
                    />
                  ) : (
                    <span className="text-gray-700 text-lg">{item}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Discussion Points */}
      <div className={`bg-white rounded-2xl shadow-md border-l-4 border-emerald-600 overflow-hidden transition-all ${isEditing ? 'ring-2 ring-emerald-100' : ''}`}>
        <div className="bg-emerald-50 px-6 py-4 border-b border-emerald-100 flex items-center gap-3">
          <div className="p-2 bg-emerald-200 rounded-lg text-emerald-700">
            <MessageCircleQuestion className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Team Discussion</span>
            <h4 className="text-lg font-bold text-gray-800">团队研讨话题</h4>
          </div>
        </div>
        <div className="p-6">
          <ul className="space-y-4">
            {editablePlan.discussionPoints.map((point, index) => (
              <li key={index} className="flex items-start gap-4 group">
                <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-sm group-hover:bg-emerald-200 transition-colors mt-1">
                  {index + 1}
                </span>
                {isEditing ? (
                   <textarea
                    value={point}
                    onChange={(e) => handleUpdatePoint(index, e.target.value)}
                    className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-300 text-gray-700 text-lg resize-y"
                    rows={2}
                  />
                ) : (
                  <p className="text-gray-700 text-lg mt-0.5">{point}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* SCRIPT GENERATION SECTION - Divider */}
      {!script && !isGeneratingScript && !isEditing && (
        <div className="flex flex-col items-center justify-center pt-8 pb-4">
          <div className="flex items-center gap-4 w-full">
             <div className="h-px bg-gray-200 flex-1"></div>
             <span className="text-gray-400 text-sm font-medium">后续步骤</span>
             <div className="h-px bg-gray-200 flex-1"></div>
          </div>
          
          <button 
            onClick={handleGenerateScript}
            className="mt-8 group relative inline-flex items-center justify-center px-8 py-3 overflow-hidden font-medium text-white transition duration-300 ease-out border-2 border-indigo-500 rounded-full shadow-md hover:shadow-lg"
          >
            <span className="absolute inset-0 flex items-center justify-center w-full h-full text-white duration-300 -translate-x-full bg-indigo-500 group-hover:translate-x-0 ease">
              <FileText className="w-6 h-6" />
            </span>
            <span className="absolute flex items-center justify-center w-full h-full text-indigo-500 transition-all duration-300 transform group-hover:translate-x-full ease">
              确认方案并生成课程逐字稿
            </span>
            <span className="relative invisible">确认方案并生成课程逐字稿</span>
          </button>
        </div>
      )}

      {/* Loading State for Script */}
      {isGeneratingScript && (
        <div className="flex flex-col items-center justify-center py-12 animate-pulse">
           <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
           <p className="text-gray-500 font-medium">AI 讲师正在为您撰写口播逐字稿...</p>
        </div>
      )}

      {/* SCRIPT DISPLAY */}
      {script && (
        <div className={`relative mt-8 bg-slate-50 rounded-2xl border-2 ${isEditing ? 'border-indigo-400 ring-4 ring-indigo-50/50' : 'border-dashed border-indigo-200'} p-8 animate-fade-in-up transition-all`}>
           <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 bg-indigo-600 text-white px-6 py-2 rounded-full shadow-lg flex items-center gap-2">
              <Mic className="w-5 h-5" />
              <span className="font-bold">课程逐字稿 (Verbatim Script)</span>
           </div>

           <div className="flex justify-between items-center mb-6 mt-4">
              {isEditing ? (
                <input
                  type="text"
                  value={script.title}
                  onChange={(e) => handleUpdateScriptTitle(e.target.value)}
                  className="text-2xl font-bold text-gray-800 bg-white border border-indigo-200 rounded px-3 py-1 w-full max-w-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="课程标题"
                />
              ) : (
                <h2 className="text-2xl font-bold text-gray-800">{script.title}</h2>
              )}
              
              {!isEditing && (
                <button 
                  onClick={handleCopyScript}
                  className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
                >
                  {scriptCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {scriptCopied ? "已复制" : "复制文稿"}
                </button>
              )}
           </div>

           <div className="space-y-8">
              {script.sections.map((section, idx) => (
                <div key={idx} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 relative group">
                   <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-3 pb-2 border-b border-gray-50 gap-2">
                      <div className="flex items-center gap-2 flex-1">
                        <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-1 rounded uppercase flex-shrink-0">Section {idx + 1}</span>
                        {isEditing ? (
                          <input 
                            type="text"
                            value={section.sectionTitle}
                            onChange={(e) => handleUpdateScriptSection(idx, 'sectionTitle', e.target.value)}
                            className="font-bold text-gray-800 border-b border-dashed border-gray-300 focus:border-indigo-500 outline-none flex-1 min-w-0"
                          />
                        ) : (
                          <h4 className="font-bold text-gray-800">{section.sectionTitle}</h4>
                        )}
                      </div>
                      {isEditing ? (
                        <div className="flex items-center gap-1 w-24">
                           <span className="text-xs text-gray-400">时长:</span>
                           <input 
                            type="text"
                            value={section.duration}
                            onChange={(e) => handleUpdateScriptSection(idx, 'duration', e.target.value)}
                            className="text-xs font-mono text-gray-600 border-b border-gray-200 focus:border-indigo-500 outline-none w-full text-right"
                          />
                        </div>
                      ) : (
                        <span className="text-xs font-mono text-gray-400 flex-shrink-0">{section.duration}</span>
                      )}
                   </div>
                   
                   <div className={`mb-4 flex items-start gap-2 bg-gray-50 p-3 rounded-lg text-sm text-gray-500 italic ${isEditing ? 'border border-indigo-100' : ''}`}>
                      <MonitorPlay className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      {isEditing ? (
                        <input 
                          type="text"
                          value={section.visualCue || ''}
                          onChange={(e) => handleUpdateScriptSection(idx, 'visualCue', e.target.value)}
                          className="bg-transparent w-full outline-none focus:text-gray-700 border-b border-transparent focus:border-indigo-300 placeholder-gray-300"
                          placeholder="画面/PPT建议..."
                        />
                      ) : (
                        <span>画面建议：{section.visualCue}</span>
                      )}
                   </div>

                   {isEditing ? (
                     <textarea 
                        value={section.content}
                        onChange={(e) => handleUpdateScriptSection(idx, 'content', e.target.value)}
                        className="w-full text-lg leading-relaxed text-gray-700 font-medium tracking-wide p-2 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-y min-h-[150px]"
                        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
                     />
                   ) : (
                     <div className="text-lg leading-relaxed text-gray-700 font-medium tracking-wide" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                        {section.content}
                     </div>
                   )}
                </div>
              ))}
           </div>
        </div>
      )}

      {/* Copy All Bottom Action */}
      <div className="flex justify-center pt-10">
        <button 
            onClick={handleCopyFullMarkdown}
            className={`
              flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform hover:-translate-y-1
              ${fullCopied 
                ? 'bg-green-100 text-green-700 border border-green-300' 
                : 'bg-white text-gray-800 border border-gray-200 hover:border-indigo-300 hover:shadow-indigo-100'}
            `}
          >
            {fullCopied ? <Check className="w-6 h-6" /> : <ClipboardList className="w-6 h-6 text-indigo-600" />}
            {fullCopied ? "已复制全部内容！" : "复制完整内容 (Markdown)"}
        </button>
      </div>

      <div className="text-center text-gray-400 text-sm pt-8 pb-12">
        由 Gemini 2.5 Flash 生成 • 专为职场导师设计
      </div>
    </div>
  );
};

export default LessonOutput;