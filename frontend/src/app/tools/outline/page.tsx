"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";

interface OutlineSection {
  title: string;
  description?: string;
  subsections?: OutlineSection[];
}

interface OutlineResult {
  title: string;
  sections: OutlineSection[];
}

export default function OutlinePage() {
  const [topic, setTopic] = useState("");
  const [paperType, setPaperType] = useState("毕业论文");
  const [wordCount, setWordCount] = useState(15000);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OutlineResult | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/v1/ai/outline", {
        topic,
        paper_type: paperType,
        word_count: wordCount,
      });
      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "生成失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">大纲生成器</h1>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold mb-4">输入论文信息</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">论文选题</label>
                <textarea
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none min-h-[120px] resize-y"
                  placeholder="描述你的论文主题，例如：人工智能技术快速发展，对传统就业市场产生了深远影响..."
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">论文类型</label>
                  <select
                    value={paperType}
                    onChange={(e) => setPaperType(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  >
                    <option value="课程论文">课程论文</option>
                    <option value="毕业论文">毕业论文</option>
                    <option value="期刊论文">期刊论文</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">字数要求</label>
                  <input
                    type="number"
                    value={wordCount}
                    onChange={(e) => setWordCount(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                    min={1000}
                    max={100000}
                  />
                </div>
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "生成中..." : "生成大纲"}
              </Button>
            </form>
          </div>

          {/* Result Display */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold mb-4">生成结果</h2>
            
            {!result ? (
              <div className="text-center py-12 text-gray-500">
                <p>填写左侧表单，点击生成按钮</p>
                <p className="text-sm mt-2">AI将根据你的选题生成完整的大纲结构</p>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-primary-600">{result.title}</h3>
                
                <div className="space-y-3">
                  {result.sections.map((section, idx) => (
                    <div key={idx} className="border-l-2 border-primary-200 pl-4">
                      <h4 className="font-semibold text-gray-900">{section.title}</h4>
                      {section.description && (
                        <p className="text-sm text-gray-600 mt-1">{section.description}</p>
                      )}
                      {section.subsections && (
                        <div className="mt-2 ml-4 space-y-2">
                          {section.subsections.map((sub, subIdx) => (
                            <div key={subIdx} className="text-sm text-gray-700">
                              <span className="font-medium">{sub.title}</span>
                              {sub.description && (
                                <span className="text-gray-500"> - {sub.description}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                
                <div className="flex gap-3 pt-4">
                  <Button variant="secondary" className="flex-1">
                    保存到项目
                  </Button>
                  <Button className="flex-1">
                    导出大纲
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
