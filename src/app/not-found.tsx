import Link from 'next/link';
import { ArrowRight, Gamepad2, Home, Search } from 'lucide-react';

const QUICK_LINKS = [
    {
        title: '三角洲行动专区',
        description: '王牌枪械 / 满改配装 / 冲分推荐',
        href: '/search?q=%E4%B8%89%E8%A7%92%E6%B4%B2',
        accent: 'from-[#CA8A04]/30 via-transparent to-transparent'
    },
    {
        title: '暗区突围专区',
        description: '高物资 / 自由撤离 / 高防护',
        href: '/search?q=%E6%9A%97%E5%8C%BA%E7%AA%81%E5%9B%B4',
        accent: 'from-[#FACC15]/30 via-transparent to-transparent'
    }
];

export default function NotFound() {
    return (
        <div className="min-h-screen bg-[#0F0E0D] text-white pt-24 pb-20 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(202,138,4,0.2),transparent_55%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(255,255,255,0.08),transparent_45%)]" />

            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-3xl">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-gray-300">
                        <span className="h-2 w-2 rounded-full bg-[#CA8A04] motion-safe:animate-pulse" />
                        页面未找到
                    </div>
                    <h1 className="font-['Russo_One'] text-5xl md:text-6xl mt-6">
                        404
                        <span className="text-[#CA8A04]"> 走丢了</span>
                    </h1>
                    <p className="text-gray-400 mt-4 text-sm md:text-base font-chakra">
                        你访问的页面不存在或已被移除。可以返回首页或直接进入账号列表继续浏览。
                    </p>

                    <div className="mt-8 flex flex-wrap gap-4">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 bg-[#CA8A04] text-white font-bold px-6 py-3 rounded-lg hover:bg-yellow-600 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA8A04] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0E0D]"
                        >
                            <Home className="w-4 h-4" />
                            返回首页
                        </Link>
                        <Link
                            href="/accounts"
                            className="inline-flex items-center gap-2 border border-white/20 text-white font-bold px-6 py-3 rounded-lg hover:border-[#CA8A04] hover:text-[#CA8A04] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA8A04] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0E0D]"
                        >
                            <Search className="w-4 h-4" />
                            去浏览账号
                        </Link>
                    </div>
                </div>

                <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {QUICK_LINKS.map((link) => (
                        <Link
                            key={link.title}
                            href={link.href}
                            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 transition cursor-pointer hover:border-[#CA8A04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA8A04] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0E0D]"
                        >
                            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition ${link.accent}`} />
                            <div className="relative z-10 flex items-center justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2 text-sm text-[#CA8A04] font-bold">
                                        <Gamepad2 className="w-4 h-4" />
                                        推荐入口
                                    </div>
                                    <h3 className="text-xl font-bold text-white mt-2">{link.title}</h3>
                                    <p className="text-xs text-gray-400 mt-2">{link.description}</p>
                                </div>
                                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-[#CA8A04] transition" />
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
