"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/auth";
import { clsx } from "clsx";

const navItems = [
  { href: "/dashboard", label: "工作台", icon: "🏠" },
  { href: "/tools/outline", label: "大纲生成", icon: "📋" },
  { href: "/tools/analyze", label: "论证分析", icon: "🔍" },
  { href: "/tools/optimize", label: "结构优化", icon: "⚡" },
  { href: "/tools/transition", label: "过渡引导", icon: "🌉" },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200">
        <div className="p-6">
          <h1 className="text-xl font-bold text-primary-600">AI论文助手</h1>
        </div>
        
        <nav className="mt-6 px-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors",
                pathname === item.href
                  ? "bg-primary-50 text-primary-600"
                  : "text-gray-700 hover:bg-gray-100"
              )}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button
            onClick={() => logout()}
            className="w-full px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-left"
          >
            退出登录
          </button>
        </div>
      </aside>
      
      {/* Main content */}
      <main className="ml-64 p-8">
        {children}
      </main>
    </div>
  );
}
