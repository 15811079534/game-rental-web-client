'use client';

import Link from 'next/link';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-gray-100 font-sans text-gray-900">
            {/* Admin Sidebar */}
            <aside className="w-64 bg-[#1C1917] text-white flex-shrink-0 flex flex-col">
                <div className="h-16 flex items-center justify-center border-b border-gray-800">
                    <span className="text-xl font-['Russo_One'] text-[#CA8A04] tracking-wider">管理后台</span>
                </div>
                <nav className="flex-1 overflow-y-auto py-4">
                    <div className="px-4 mb-2 text-xs text-gray-500 font-bold uppercase tracking-wider">核心管理</div>
                    <Link href="/admin/dashboard" className="flex items-center gap-3 px-6 py-3 text-gray-400 hover:text-white hover:bg-gray-800 transition">
                        <i className="fas fa-tachometer-alt w-5"></i> 数据概览
                    </Link>
                    <Link href="/admin/audit" className="flex items-center gap-3 px-6 py-3 text-gray-400 hover:text-white hover:bg-gray-800 transition">
                        <i className="fas fa-check-circle w-5"></i> 账号审核
                    </Link>
                    <Link href="/admin/disputes" className="flex items-center gap-3 px-6 py-3 text-gray-400 hover:text-white hover:bg-gray-800 transition">
                        <i className="fas fa-gavel w-5"></i> 纠纷处理
                    </Link>
                    <Link href="/" className="mt-8 flex items-center gap-3 px-6 py-3 text-gray-500 hover:text-white transition border-t border-gray-800">
                        <i className="fas fa-arrow-left w-5"></i> 返回前台
                    </Link>
                </nav>
            </aside>

            {/* Main Content */}
            <div className="flex-grow flex flex-col h-screen overflow-hidden">
                <header className="h-16 bg-white shadow-sm flex items-center justify-between px-8 z-10 flex-shrink-0">
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                        <span className="font-bold text-gray-900">管理控制台</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-bold text-xs text-gray-600">A</span>
                        <span className="text-sm font-bold">管理员</span>
                    </div>
                </header>

                <main className="p-8 overflow-y-auto flex-grow">
                    {children}
                </main>
            </div>
        </div>
    );
}
