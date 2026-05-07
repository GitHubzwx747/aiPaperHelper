"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";

export default function TransitionPage() {
  const [prevParagraph, setPrevParagraph] = useState("");
  const [nextParagraph, setNextParagraph] = useState("");
  const [style, setStyle] = useState<"formal" | "natural" | "concise">("formal");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/v1/ai/transition", {
        prev_paragraph: prevParagraph,
        next_paragraph: nextParagraph,
        style,
      });
      setSuggestions(response.data.suggestions);
    } catch (err: any) {
      setError(err.response?.data?.detail || "生成失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const styleLabels = {
    formal: "学术正式",
    natural: "流畅自然",
    concise: "简洁明了",
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">过渡引导</h1>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  前一段落
                </label>
                <textarea
                  value={prevParagraph}
                  onChange={(e) => setPrevParagraph(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none min-h-[150px] resize-y"
                  placeholder="输入前一段落的内容..."
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  后一段落
                </label>
                <textarea
                  value={nextParagraph}
                  onChange={(e) => setNextParagraph(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none min-h-[150px] resize-y"
                  placeholder="输入后一段落的内容..."
                  required
                />
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">过渡风格</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value as typeof style)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                >
                  <option value="formal">学术正式</option>
                  <option value="natural">流畅自然</option>
                  <option value="concise">简洁明了</option>
                </select>
              </div>
              
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">&nbsp;</label>
                <Button type="submit" disabled={loading}>
                  {loading ? "生成中..." : "生成过渡句"}
                </Button>
              </div>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}
          </form>
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">
              过渡句建议（{styleLabels[style]}风格）
            </h2>
            {suggestions.map((suggestion, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-start justify-between gap-4 hover:shadow-md transition-shadow"
              >
                <p className="text-gray-700 flex-1">{suggestion}</p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleCopy(suggestion, idx)}
                  >
                    {copiedIdx === idx ? "已复制" : "复制"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
