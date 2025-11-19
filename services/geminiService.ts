import { GoogleGenAI, Type } from "@google/genai";
import { LessonPlan, LessonRequest, FullScript } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateLessonScript = async (request: LessonRequest): Promise<LessonPlan> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    你是一名资深的企业培训师（面向职场成年人）。我想向我的团队或学员讲解一个深刻的职场/商业概念。

    概念： "${request.concept}"
    ${request.scenario ? `指定场景/行业背景： "${request.scenario}"` : "请构思一个真实的职场办公场景（如跨部门协作、客户谈判、项目管理、团队冲突、向上管理等）。"}

    请生成一份培训脚本，严格包含以下三个部分（全部使用简体中文）：
    1. 【职场情境】：构建一个具有代入感的职场案例故事。要具体、真实，反映职场人的痛点或常见困境。
    2. 【深度解析】：基于上面的案例，专业拆解“${request.concept}”。必须包含以下三点：
       - 是什么：清晰定义该概念在案例中的体现。
       - 怎么做：提供一个具体的思维模型、工具或步骤（例如：使用STAR法则、3W1H等）。
       - Todo list：提供3-5条具体的个人行动清单。
    3. 【团队研讨】：提出3个引导性问题，用于团队会议讨论，引发反思。

    请以严格的 JSON 格式返回。
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          storyTitle: {
            type: Type.STRING,
            description: "一个专业的职场案例标题",
          },
          storyContent: {
            type: Type.STRING,
            description: "职场情境案例内容，中文，约250字",
          },
          conceptAnalysis: {
            type: Type.OBJECT,
            description: "概念的深度解析结构化数据",
            properties: {
              what: { type: Type.STRING, description: "是什么：概念定义与背景" },
              how: { type: Type.STRING, description: "怎么做：具体的工具、方法论或步骤" },
              todo: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Todo list：3-5条可执行的行动计划" 
              }
            },
            required: ["what", "how", "todo"]
          },
          discussionPoints: {
            type: Type.ARRAY,
            items: {
              type: Type.STRING,
            },
            description: "3个团队研讨问题",
          },
        },
        required: ["storyTitle", "storyContent", "conceptAnalysis", "discussionPoints"],
      },
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as LessonPlan;
  }

  throw new Error("Failed to generate lesson plan");
};

export const generateFullScript = async (plan: LessonPlan): Promise<FullScript> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    你是一名**线上微课/短视频讲师**。请根据以下大纲，撰写一份**节奏紧凑、有代入感且专业**的逐字稿（Verbatim Script）。

    【核心原则】：
    1. **拒绝废话**：严禁使用“大家好”、“今天分享的是”、“好，那么”等无意义的连接词。
    2. **直击痛点**：开头必须立刻抓住注意力。
    3. **口语化**：使用短句，像朋友聊天一样自然，但内容要有深度。

    【结构具体要求】：
    1. **【痛点直击】(Hook)**：
       - **禁止自我介绍**。
       - **必须**以一个反问句或描述一种扎心的现状开场。
       - 随后立即切入案例。
    
    2. **【案例还原】(Story)**：
       - 不要只做枯燥的概述。要**还原现场感**。
       - 使用1-2句心理描写或具体动作（如：“你盯着屏幕发呆”、“客户直接挂了电话”），让听众觉得“这说的不就是我吗？”。
       - 案例讲完后，直接点题。

    3. **【权威背书与定义】(Concept Origin & Define)**：
       - **关键要求**：在解释概念前，尽量简短提及这个概念的**出处、来源或权威性**（例如：“这就是诺贝尔奖得主XXX提出的...”、“这在心理学上被称为...”、“管理学大师德鲁克曾说过...”），以增加内容的可信度。
       - 然后清晰解释它在案例中意味着什么。

    4. **【实操方法】(How-to)**：
       - 给出具体的步骤。使用“第一步、第二步”或“只需做三件事”这样的结构。
       - 语言要干脆利落。

    5. **【课后思考】(Call to Action)**：
       - 留下一个引发内省的问题。
       - 话术：“最后留个思考题... 欢迎评论区交流。”

    以下是课程大纲内容：
    标题：${plan.storyTitle}
    案例素材：${plan.storyContent}
    
    核心知识点：
    - 概念：${plan.conceptAnalysis.what}
    - 方法：${plan.conceptAnalysis.how}
    - 行动：${plan.conceptAnalysis.todo.join("; ")}
    
    研讨问题：${plan.discussionPoints.join("; ")}

    请生成 JSON 格式的逐字稿。
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: "课程主标题",
          },
          sections: {
            type: Type.ARRAY,
            description: "课程的各个脚本段落",
            items: {
              type: Type.OBJECT,
              properties: {
                sectionTitle: { type: Type.STRING, description: "段落名称（如：痛点直击、案例还原、核心原理、实操步骤、课后思考）" },
                content: { type: Type.STRING, description: "讲师的逐字口播文稿" },
                duration: { type: Type.STRING, description: "预计时长" },
                visualCue: { type: Type.STRING, description: "画面/PPT建议" }
              },
              required: ["sectionTitle", "content", "duration"]
            }
          }
        },
        required: ["title", "sections"],
      },
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as FullScript;
  }

  throw new Error("Failed to generate full script");
};
