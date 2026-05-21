"use client";

import { useState } from "react";
import { AnalysisResult, Subject } from "@/app/page";

interface Props {
  result: AnalysisResult;
  subject: Subject;
  onReset: () => void;
}

export default function ResultDisplay({ result, subject, onReset }: Props) {
  const [revealedAnswers, setRevealedAnswers] = useState<Set<number>>(new Set());
  const [revealedSimilar, setRevealedSimilar] = useState<Set<number>>(new Set());

  const toggleBlankAnswer = (idx: number) => {
    setRevealedAnswers((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleSimilarAnswer = (idx: number) => {
    setRevealedSimilar((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* 상단 정보 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{subject}</span>
          <button
            onClick={onReset}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← 다시 하기
          </button>
        </div>
        <h2 className="text-lg font-bold text-gray-800">{result.topic}</h2>
      </div>

      {/* 개념 요약 */}
      <section className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-700 mb-3">핵심 개념 요약</h3>
        <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-line bg-gray-50 rounded-xl p-4">
          {result.conceptSummary}
        </div>
      </section>

      {/* 빈칸 문제 */}
      <section className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-700 mb-4">
          빈칸 채우기 문제
          <span className="ml-2 text-xs text-gray-400 font-normal">10문제</span>
        </h3>
        <div className="space-y-3">
          {result.blankProblems.map((item, idx) => (
            <div key={idx} className="border border-gray-100 rounded-xl p-4 bg-gray-50">
              <p className="text-sm text-gray-700 leading-relaxed">
                <span className="font-semibold text-gray-500 mr-2">{idx + 1}.</span>
                {item.question}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  onClick={() => toggleBlankAnswer(idx)}
                  className="text-xs px-3 py-1 rounded-lg bg-white border border-gray-200 text-gray-500 hover:border-gray-400 transition-colors"
                >
                  {revealedAnswers.has(idx) ? "정답 숨기기" : "정답 보기"}
                </button>
                {revealedAnswers.has(idx) && (
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
                    {item.answer}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 유사 문제 */}
      <section className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-700 mb-4">
          유사 문제
          <span className="ml-2 text-xs text-gray-400 font-normal">{result.similarProblems.length}문제</span>
        </h3>
        <div className="space-y-4">
          {result.similarProblems.map((item, idx) => (
            <div key={idx} className="border border-gray-100 rounded-xl p-4 bg-gray-50">
              <p className="text-sm text-gray-700 leading-relaxed">
                <span className="font-semibold text-gray-500 mr-2">{idx + 1}.</span>
                {item.question}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => toggleSimilarAnswer(idx)}
                  className="text-xs px-3 py-1 rounded-lg bg-white border border-gray-200 text-gray-500 hover:border-gray-400 transition-colors"
                >
                  {revealedSimilar.has(idx) ? "정답 숨기기" : "정답 보기"}
                </button>
              </div>
              {revealedSimilar.has(idx) && (
                <div className="mt-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="text-xs font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-lg whitespace-nowrap">
                      정답: {item.answer}
                    </span>
                  </div>
                  {item.explanation && (
                    <p className="text-xs text-gray-500 leading-relaxed bg-white rounded-lg p-3 border border-gray-100">
                      {item.explanation}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 다시 하기 버튼 */}
      <button
        onClick={onReset}
        className="w-full py-4 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-2xl transition-colors text-base shadow-sm"
      >
        새 문제 업로드하기
      </button>
    </div>
  );
}
