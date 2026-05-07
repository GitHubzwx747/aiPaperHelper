import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-50 to-white py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              AI论文写作助手
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              专注于结构与逻辑优化，帮助你写出逻辑严密、论证有力的学术论文
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/auth/register" className="bg-primary-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-primary-700 transition-colors">
                立即开始
              </Link>
              <Link href="/tools/outline" className="bg-gray-100 text-gray-800 px-8 py-3 rounded-lg text-lg font-medium hover:bg-gray-200 transition-colors">
                体验一下
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            四大核心功能
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              title="大纲生成"
              description="输入选题，自动生成完整章节结构"
              icon="📋"
            />
            <FeatureCard
              title="论证分析"
              description="智能识别论点，标注逻辑漏洞"
              icon="🔍"
            />
            <FeatureCard
              title="结构优化"
              description="优化章节顺序，强化论证逻辑"
              icon="⚡"
            />
            <FeatureCard
              title="过渡引导"
              description="生成流畅自然的段落过渡"
              icon="🌉"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            三步完成论文
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <StepCard step={1} title="创建项目" description="注册账号，创建你的论文项目" />
            <StepCard step={2} title="生成大纲" description="输入选题，让AI帮你规划结构" />
            <StepCard step={3} title="迭代优化" description="分析、优化、过渡，反复打磨" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-gray-900 text-gray-400 text-center">
        <p>&copy; 2026 AI论文写作助手. All rights reserved.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ title, description, icon }: { title: string; description: string; icon: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center hover:shadow-lg transition-shadow">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function StepCard({ step, title, description }: { step: number; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center text-xl font-bold mb-4">
        {step}
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-center">{description}</p>
    </div>
  );
}
