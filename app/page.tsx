"use client";

import { useState } from "react";
import SubjectSelector from "@/components/SubjectSelector";
import ImageUploader from "@/components/ImageUploader";
import ProblemCountSelector from "@/components/ProblemCountSelector";
import ResultDisplay from "@/components/ResultDisplay";

export type Subject = "국어" | "영어" | "수학" | "과학" | "역사";

export interface AnalysisResult {
  topic: string;
  conceptSummary: string;
  blankProblems: { question: string; answer: string }[];
  similarProblems: { question: string; answer: string; explanation: string }[];
}

export default function Home() {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [problemCount, setProblemCount] = useState<number>(3);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!selectedSubject) {
      setError("과목을 선택해주세요.");
      return;
    }
    if (!uploadedImage) {
      setError("문제 사진을 업로드해주세요.");
      return;
    }

    setError(null);
    setIsLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: selectedSubject,
          imageBase64: uploadedImage,
          problemCount,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "문제 생성에 실패했습니다.");
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setUploadedImage(null);
    setUploadedFileName("");
    setError(null);
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">주은이의 오답노트</h1>
            <p className="text-sm text-gray-500 mt-1">
              문제 사진을 업로드하면 AI가 분석하고 유사 문제를 만들어줍니다
            </p>
          </div>
          <div className="w-36 h-36 rounded-full overflow-hidden border-2 border-gray-200 flex-shrink-0">
            <img src="/profile.png" alt="프로필" className="w-full h-full object-cover object-top" />
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {!result ? (
          <>
            {/* 과목 선택 */}
            <section className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-base font-semibold text-gray-700 mb-4">과목 선택</h2>
              <SubjectSelector
                selected={selectedSubject}
                onSelect={setSelectedSubject}
              />
            </section>

            {/* 문제 사진 업로드 */}
            <section className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-base font-semibold text-gray-700 mb-4">문제 사진 업로드</h2>
              <ImageUploader
                image={uploadedImage}
                fileName={uploadedFileName}
                onUpload={(base64, name) => {
                  setUploadedImage(base64);
                  setUploadedFileName(name);
                  setError(null);
                }}
                onRemove={() => {
                  setUploadedImage(null);
                  setUploadedFileName("");
                }}
              />
            </section>

            {/* 문제 개수 선택 */}
            <section className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-base font-semibold text-gray-700 mb-4">생성할 유사 문제 개수</h2>
              <ProblemCountSelector count={problemCount} onChange={setProblemCount} />
            </section>

            {/* 오류 메시지 */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* 생성 버튼 */}
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full py-4 bg-gray-800 hover:bg-gray-700 disabled:bg-gray-400 text-white font-semibold rounded-2xl transition-colors text-base shadow-sm"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  AI가 문제를 분석 중입니다...
                </span>
              ) : (
                "문제 생성하기"
              )}
            </button>
          </>
        ) : (
          <ResultDisplay result={result} subject={selectedSubject!} onReset={handleReset} />
        )}
      </div>
    </main>
  );
}
