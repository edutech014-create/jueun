"use client";

import { Subject } from "@/app/page";

const SUBJECTS: Subject[] = ["국어", "영어", "수학", "과학", "역사"];

const SUBJECT_COLORS: Record<Subject, string> = {
  국어: "border-blue-300 bg-blue-50 text-blue-700",
  영어: "border-green-300 bg-green-50 text-green-700",
  수학: "border-purple-300 bg-purple-50 text-purple-700",
  과학: "border-orange-300 bg-orange-50 text-orange-700",
  역사: "border-red-300 bg-red-50 text-red-700",
};

const SUBJECT_ACTIVE: Record<Subject, string> = {
  국어: "border-blue-500 bg-blue-500 text-white",
  영어: "border-green-500 bg-green-500 text-white",
  수학: "border-purple-500 bg-purple-500 text-white",
  과학: "border-orange-500 bg-orange-500 text-white",
  역사: "border-red-500 bg-red-500 text-white",
};

interface Props {
  selected: Subject | null;
  onSelect: (subject: Subject) => void;
}

export default function SubjectSelector({ selected, onSelect }: Props) {
  return (
    <div className="flex flex-wrap gap-3">
      {SUBJECTS.map((subject) => (
        <button
          key={subject}
          onClick={() => onSelect(subject)}
          className={`px-6 py-2.5 rounded-xl border-2 font-semibold text-sm transition-all ${
            selected === subject
              ? SUBJECT_ACTIVE[subject]
              : `${SUBJECT_COLORS[subject]} hover:opacity-80`
          }`}
        >
          {subject}
        </button>
      ))}
    </div>
  );
}
