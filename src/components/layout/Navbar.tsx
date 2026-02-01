'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/auth';
import { useRouter, usePathname } from 'next/navigation';
import { useState } from 'react';
import { Search, Menu, X } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuthStore();
    const router = useRouter();
    const pathname = usePathname();
    const [keyword, setKeyword] = useState('');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        router.push('/auth/login');
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (keyword.trim()) {
            router.push(`/search?q=${encodeURIComponent(keyword)}`);
            setKeyword('');
        }
    };

    const navLinks = [
        { href: '/', label: '首页' },
        { href: '/accounts', label: '游戏账号' },
        { href: '/owner', label: '我要出租' },
        { href: '/messages', label: '消息中心', auth: true },
        { href: '/help', label: '帮助中心' },
    ];

    const isActive = (href: string) => {
        if (href === '/') return pathname === '/';
        return pathname.startsWith(href);
    };

    return (
        <nav className="bg-[#1C1917]/95 backdrop-blur-md text-white sticky top-0 z-50 border-b-2 border-[#CA8A04]/20">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo + Nav Links */}
                <div className="flex items-center space-x-8">
                    <Link href="/" className="text-2xl font-['Russo_One'] text-[#CA8A04] tracking-wider flex items-center gap-2 hover:opacity-90 transition cursor-pointer">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                        </svg>
                        RENT.AL
                    </Link>

                    {/* Desktop Nav Links */}
                    <div className="hidden md:flex space-x-6">
                        {navLinks.map((link) => {
                            // 需要登录的链接，未登录时不显示
                            if (link.auth && !user) return null;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`py-5 transition cursor-pointer ${
                                        isActive(link.href)
                                            ? 'font-bold text-white border-b-2 border-[#CA8A04]'
                                            : 'text-gray-400 hover:text-white'
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* Search + Auth */}
                <div className="flex items-center space-x-4">
                    {/* Search Bar - Desktop */}
                    <form onSubmit={handleSearch} className="relative hidden lg:block">
                        <input
                            type="text"
                            placeholder="搜索游戏 / 账号..."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            className="bg-gray-800 border border-gray-700 rounded-full py-1.5 px-4 pr-10 text-sm w-64 focus:outline-none focus:border-[#CA8A04] transition text-gray-300 placeholder-gray-500"
                        />
                        <button type="submit" className="absolute right-3 top-2 text-gray-500 hover:text-[#CA8A04] transition cursor-pointer">
                            <Search className="w-4 h-4" />
                        </button>
                    </form>

                    {/* Auth Actions */}
                    {user ? (
                        <div className="flex items-center gap-4">
                            <Link href="/profile" className="flex items-center gap-2 group cursor-pointer">
                                <div className="w-8 h-8 rounded-full bg-gray-700 border border-gray-600 flex items-center justify-center text-xs font-bold text-[#CA8A04] group-hover:border-[#CA8A04] transition">
                                    {user.nickname?.substring(0, 2).toUpperCase()}
                                </div>
                                <span className="text-sm font-bold hidden md:block group-hover:text-[#CA8A04] transition">{user.nickname}</span>
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="text-xs text-gray-500 hover:text-white font-bold border border-gray-700 px-3 py-1.5 rounded transition cursor-pointer"
                            >
                                退出
                            </button>
                        </div>
                    ) : (
                        <div className="hidden md:flex items-center gap-3">
                            <Link href="/auth/login" className="text-sm font-bold text-gray-300 hover:text-white transition cursor-pointer">登录</Link>
                            <Link
                                href="/auth/register"
                                className="bg-[#CA8A04] text-white text-sm font-['Russo_One'] px-5 py-1.5 rounded-full hover:bg-yellow-600 transition shadow-lg shadow-yellow-500/20 cursor-pointer"
                            >
                                免费注册
                            </Link>
                        </div>
                    )}

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="md:hidden text-gray-300 hover:text-white transition cursor-pointer p-2"
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="md:hidden bg-[#1C1917] border-t border-gray-800">
                    <div className="container mx-auto px-4 py-4 space-y-4">
                        {/* Mobile Search */}
                        <form onSubmit={handleSearch} className="relative">
                            <input
                                type="text"
                                placeholder="搜索游戏 / 账号..."
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                                className="w-full bg-gray-800 border border-gray-700 rounded-full py-2 px-4 pr-10 text-sm focus:outline-none focus:border-[#CA8A04] transition text-gray-300 placeholder-gray-500"
                            />
                            <button type="submit" className="absolute right-3 top-2.5 text-gray-500 hover:text-[#CA8A04] transition cursor-pointer">
                                <Search className="w-4 h-4" />
                            </button>
                        </form>

                        {/* Mobile Nav Links */}
                        <div className="space-y-2">
                            {navLinks.map((link) => {
                                // 需要登录的链接，未登录时不显示
                                if (link.auth && !user) return null;
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`block py-2 px-3 rounded transition cursor-pointer ${
                                            isActive(link.href)
                                                ? 'font-bold text-[#CA8A04] bg-gray-800'
                                                : 'text-gray-400 hover:text-white hover:bg-gray-800'
                                        }`}
                                    >
                                        {link.label}
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Mobile Auth */}
                        {!user && (
                            <div className="flex gap-3 pt-2 border-t border-gray-800">
                                <Link
                                    href="/auth/login"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex-1 text-center text-sm font-bold text-gray-300 py-2 border border-gray-700 rounded hover:bg-gray-800 transition cursor-pointer"
                                >
                                    登录
                                </Link>
                                <Link
                                    href="/auth/register"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex-1 text-center bg-[#CA8A04] text-white text-sm font-bold py-2 rounded hover:bg-yellow-600 transition cursor-pointer"
                                >
                                    免费注册
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
