import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { subject, imageBase64, problemCount } = await req.json();

    if (!subject || !imageBase64 || !problemCount) {
      return NextResponse.json({ error: "필수 값이 누락되었습니다." }, { status: 400 });
    }

    const base64Data = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
    const mimeType = imageBase64.startsWith("data:image/png") ? "image/png" : "image/jpeg";

    const prompt = `당신은 중학교 ${subject} 선생님입니다. 업로드된 문제 사진을 분석하여 아래 JSON 형식으로 응답하세요.

응답은 반드시 아래 JSON 형식만 출력하고 다른 텍스트는 포함하지 마세요:

{
  "topic": "문제의 주제/단원명 (예: 2차 방정식, 광합성, 조선의 건국 등)",
  "conceptSummary": "이 단원의 핵심 개념 요약 (3~5줄, 학생이 이해하기 쉽게 작성)",
  "blankProblems": [
    {"question": "빈칸이 포함된 문장 (___ 로 표시)", "answer": "정답"},
    ... (총 10개)
  ],
  "similarProblems": [
    {"question": "유사한 유형의 문제", "answer": "정답", "explanation": "해설 (2~3문장)"},
    ... (총 ${problemCount}개)
  ]
}

규칙:
- topic: 사진 속 문제의 단원 또는 주제를 명확하게 작성
- conceptSummary: 해당 단원의 중점 개념을 요약 (핵심 용어 포함)
- blankProblems: 핵심 개념의 빈칸 채우기 문제 정확히 10개 (중학교 수준)
- similarProblems: 업로드한 문제와 유사한 유형 정확히 ${problemCount}개 (중학교 수준)
- 모든 내용은 한국어로 작성`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Data}`,
                detail: "high",
              },
            },
            { type: "text", text: prompt },
          ],
        },
      ],
      max_tokens: 4096,
      temperature: 0.7,
    });

    const content = response.choices[0]?.message?.content ?? "";

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "AI 응답 파싱에 실패했습니다." }, { status: 500 });
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "서버 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
