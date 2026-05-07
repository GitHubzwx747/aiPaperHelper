"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";

interface OptimizeResult {
  optimized_outline: any;
  reasons: string[];
}

export default function OptimizePage() {
  const [outlineJson, setOutlineJson] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OptimizeResult | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const outline = JSON.parse(outlineJson);
      const response = await api.post("/api/v1/ai/optimize", {
        outline,
        reason,
      });
      setResult(response.data);
    } catch (err: any) {
      if (err instanceof SyntaxError) {
        setError("JSON格式错误，请检查");
      } else {
        setError(err.response?.data?.detail || "优化失败，请稍后重试");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">结构优化器</h1>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold mb-4">输入大纲</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  大纲JSON
                </label>
                <textarea
                  value={outlineJson}
                  onChange={(e) => setOutlineJson(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none min-h-[300px] resize-y font-mono text-sm"
                  placeholder={`{
  "title": "论文标题",
  "sections": [...]
}`}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  优化要求（可选）
                </label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  placeholder="例如：希望加强论证部分的逻辑"
                />
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "优化中..." : "优化结构"}
              </Button>
            </form>
          </div>

          {/* Result */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold mb-4">优化结果</h2>
            
            {!result ? (
              <div className="text-center py-12 text-gray-500">
                <p>输入大纲后点击优化按钮</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <h3 className="font-semibold text-green-800 mb-2">优化理由：</h3>
                  <ul className="text-sm text-green-700 space-y-1">
                    {result.reasons.map((reason, idx) => (
                      <li key={idx}>• {reason}</li>
                    ))}
                  </ul>
                </div>
                
                <div className="p-4 bg-gray-50 rounded-lg">
                  <pre className="text-sm overflow-x-auto">
                    {JSON.stringify(result.optimized_outline, null, 2)}
                  </pre>
                </div>
                
                <Button className="w-full">
                  应用优化结果
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
