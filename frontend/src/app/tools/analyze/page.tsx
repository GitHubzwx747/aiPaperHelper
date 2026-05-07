"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";

interface Argument {
  text: string;
  position: { start: number; end: number };
  strength: "strong" | "medium" | "weak";
  issues: string[];
}

interface AnalyzeResult {
  arguments: Argument[];
  logic_chain: string[];
  suggestions: string[];
}

export default function AnalyzePage() {
  const [content, setContent] = useState("");
  const [mode, setMode] = useState<"paragraph" | "full">("paragraph");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/v1/ai/analyze", {
        content,
        mode,
      });
      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "分析失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  const strengthColor = (strength: string) => {
    switch (strength) {
      case "strong": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "weak": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const strengthLabel = (strength: string) => {
    switch (strength) {
      case "strong": return "强";
      case "medium": return "中";
      case "weak": return "弱";
      default: return strength;
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">论证分析器</h1>

        <div className="space-y-6">
          {/* Input Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  输入论文内容
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none min-h-[200px] resize-y"
                  placeholder="粘贴你想要分析的论文段落或全文..."
                  required
                />
              </div>
              
              <div className="flex items-center gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">分析模式</label>
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value as "paragraph" | "full")}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  >
                    <option value="paragraph">逐段分析</option>
                    <option value="full">全文分析</option>
                  </select>
                </div>
                
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">&nbsp;</label>
                  <Button type="submit" disabled={loading}>
                    {loading ? "分析中..." : "开始分析"}
                  </Button>
                </div>
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}
            </form>
          </div>

          {/* Results Section */}
          {result && (
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Arguments */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold mb-4">论点识别</h2>
                <div className="space-y-4">
                  {result.arguments.map((arg, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="text-gray-900">{arg.text}</p>
                        <span className={`text-xs px-2 py-1 rounded ${strengthColor(arg.strength)}`}>
                          {strengthLabel(arg.strength)}
                        </span>
                      </div>
                      {arg.issues.length > 0 && (
                        <div className="mt-2">
                          <span className="text-xs text-red-600">问题：</span>
                          <ul className="text-xs text-red-600 list-disc list-inside">
                            {arg.issues.map((issue, i) => (
                              <li key={i}>{issue}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Logic Chain & Suggestions */}
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-lg font-semibold mb-4">论证链路</h2>
                  <div className="space-y-2">
                    {result.logic_chain.map((step, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-primary-600 font-medium">{idx + 1}</span>
                        <span className="text-gray-700">{step}</span>
                        {idx < result.logic_chain.length - 1 && (
                          <span className="text-gray-400">→</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-lg font-semibold mb-4">改进建议</h2>
                  <ul className="space-y-2">
                    {result.suggestions.map((suggestion, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary-600">💡</span>
                        <span className="text-gray-700">{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
