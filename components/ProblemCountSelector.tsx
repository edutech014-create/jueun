"use client";

const OPTIONS = [1, 2, 3, 5, 10];

interface Props {
  count: number;
  onChange: (count: number) => void;
}

export default function ProblemCountSelector({ count, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-3">
      {OPTIONS.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`px-5 py-2 rounded-xl border-2 font-semibold text-sm transition-all ${
            count === n
              ? "border-gray-800 bg-gray-800 text-white"
              : "border-gray-200 bg-white text-gray-600 hover:border-gray-400"
          }`}
        >
          {n}개
        </button>
      ))}
    </div>
  );
}
