import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GradingResult {
  scores: number[];
  reasonings: string[];
  totalScore: number;
}

export async function gradeResponse(
  topicTitle: string,
  questions: string[],
  answers: string[],
  rubric: string
): Promise<GradingResult> {
  const prompt = `
You are a research assistant helping grade student responses for a study on critical thinking.
You must grade strictly and consistently based only on the rubric provided. Do not give extra points for effort or politeness. Do not penalize for grammar or language errors — only evaluate the quality of critical thinking.

The student read a text about ${topicTitle} and answered ${questions.length} questions.

RUBRIC:
${rubric}

STUDENT ANSWERS:
${questions.map((q, i) => `QUESTION ${i + 1}: ${q}\nANSWER ${i + 1}: ${answers[i]}`).join('\n\n')}

For each question, output ONLY in this exact format:
Q1: [score]/3 — [one sentence explanation of why you gave this score]
Q2: [score]/3 — [one sentence explanation of why you gave this score]
Q3: [score]/3 — [one sentence explanation of why you gave this score]
Q4: [score]/3 — [one sentence explanation of why you gave this score]
TOTAL: [score]/12
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    const text = response.text || "";
    const lines = text.split('\n').filter(l => l.trim().startsWith('Q') || l.trim().startsWith('TOTAL'));
    
    const scores: number[] = [];
    const reasonings: string[] = [];
    let totalScore = 0;

    lines.forEach(line => {
      if (line.startsWith('Q')) {
        const match = line.match(/Q\d+: (\d)\/3 — (.*)/);
        if (match) {
          scores.push(parseInt(match[1]));
          reasonings.push(match[2]);
        }
      } else if (line.startsWith('TOTAL')) {
        const match = line.match(/TOTAL: (\d+)\/12/);
        if (match) {
          totalScore = parseInt(match[1]);
        }
      }
    });

    // Fallback if parsing fails
    if (scores.length === 0) {
      return { scores: [0,0,0,0], reasonings: ["Failed to parse AI response"], totalScore: 0 };
    }

    return { scores, reasonings, totalScore };
  } catch (error) {
    console.error("AI Grading Error:", error);
    return { scores: [0,0,0,0], reasonings: ["Error during AI grading"], totalScore: 0 };
  }
}
