import Link from 'next/link';
import { BookOpen, ChevronRight, CreditCard, FileText, Headset, Search, ShieldCheck } from 'lucide-react';

const HELP_CATEGORIES = [
    {
        title: '账号租用流程',
        description: '从选号、下单到上号的完整指引。',
        icon: BookOpen,
        href: '/accounts'
    },
    {
        title: '支付与押金',
        description: '支付方式、押金规则与退款说明。',
        icon: CreditCard,
        href: '/profile'
    },
    {
        title: '账号安全',
        description: '账号保护、违规处理与安全提示。',
        icon: ShieldCheck,
        href: '/settings'
    },
    {
        title: '纠纷处理',
        description: '异常订单、退款与纠纷申诉指引。',
        icon: FileText,
        href: '/messages'
    }
];

const FAQ_LIST = [
    {
        title: '租号过程中会看到账号密码吗？',
        content: '仅在租用中通过上号器安全托管方式获取，系统将记录所有登录行为，租期结束后自动失效。'
    },
    {
        title: '押金多久退回？',
        content: '订单完成且无违规后，押金将在 1-3 日内原路退回或进入余额。'
    },
    {
        title: '可以续租吗？',
        content: '支持续租，若账号未被他人预订，可在订单详情中申请续租。'
    },
    {
        title: '租号过程中账号被封怎么办？',
        content: '平台将介入处理并根据检测报告判断责任归属，必要时发起退款或赔付。'
    }
];

export default function HelpPage() {
    return (
        <div className="min-h-screen bg-[#0F0E0D] text-white pt-24 pb-20">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
                    <div>
                        <div className="text-sm font-bold text-[#CA8A04] tracking-wider">帮助中心</div>
                        <h1 className="font-['Russo_One'] text-4xl md:text-5xl mt-3">
                            快速解决租号问题
                        </h1>
                        <p className="text-gray-400 text-sm md:text-base mt-4 font-chakra">
                            常见问题、流程指引与安全规范，帮助你更安心地租用高端账号。
                        </p>
                        <div className="mt-6 flex items-center gap-3">
                            <div className="relative flex-1">
                                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="搜索帮助内容..."
                                    className="w-full bg-white/10 border border-white/10 rounded-lg pl-9 pr-4 py-3 text-sm text-white placeholder:text-gray-500 focus:border-[#CA8A04] outline-none transition"
                                />
                            </div>
                            <button className="bg-[#CA8A04] text-white font-bold px-6 py-3 rounded-lg hover:bg-yellow-600 transition cursor-pointer">
                                搜索
                            </button>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                        <div className="flex items-center gap-2 text-[#CA8A04] text-sm font-bold">
                            <Headset className="w-4 h-4" />
                            7×24 在线客服
                        </div>
                        <h2 className="font-['Russo_One'] text-2xl mt-4">专属客服实时响应</h2>
                        <p className="text-xs text-gray-400 mt-3 font-chakra">
                            账号纠纷、支付疑问、上号异常等问题，实时联系平台客服处理。
                        </p>
                        <Link
                            href="/messages?tab=service"
                            className="mt-6 inline-flex items-center gap-2 bg-[#CA8A04] text-white font-bold px-5 py-3 rounded-lg hover:bg-yellow-600 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA8A04] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0E0D]"
                        >
                            进入客服 <ChevronRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>

                <section className="mt-12">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="font-['Russo_One'] text-2xl">热门指引</h2>
                        <Link href="/accounts" className="text-xs font-bold text-gray-400 hover:text-[#CA8A04] transition cursor-pointer">
                            查看全部账号 <ChevronRight className="inline w-4 h-4" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {HELP_CATEGORIES.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.title}
                                    href={item.href}
                                    className="group rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-[#CA8A04] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA8A04] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0E0D]"
                                >
                                    <div className="flex items-center gap-2 text-[#CA8A04] text-sm font-bold">
                                        <Icon className="w-4 h-4" />
                                        指引
                                    </div>
                                    <h3 className="text-lg font-bold text-white mt-3">{item.title}</h3>
                                    <p className="text-xs text-gray-400 mt-2">{item.description}</p>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                <section className="mt-12">
                    <h2 className="font-['Russo_One'] text-2xl mb-6">常见问题</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {FAQ_LIST.map((faq) => (
                            <div key={faq.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                                <h3 className="font-bold text-white">{faq.title}</h3>
                                <p className="text-xs text-gray-400 mt-2">{faq.content}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
