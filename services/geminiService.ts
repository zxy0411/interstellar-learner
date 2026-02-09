
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const extractKeywordsAndHotspots = async (text: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `分析以下学习内容，提取3-5个核心关键词。如果是医学、机械或解剖学等视觉内容，请建议图片锚点位置（名称及坐标）。内容：${text}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            suggestedHotspots: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  x: { type: Type.NUMBER, description: "百分比 0-100" },
                  y: { type: Type.NUMBER, description: "百分比 0-100" }
                }
              }
            }
          },
          required: ["keywords"]
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Error:", error);
    return { keywords: [], suggestedHotspots: [] };
  }
};
