'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import AccountCard from '@/components/business/AccountCard';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ApiResponse, GameAccount } from '@/types';

type HomeAccount = {
    id: number;
    title: string;
    gameName: string;
    hourlyPrice: number;
    images?: string[];
    status?: GameAccount['status'];
    rating?: number;
    tags?: string[];
};

// 轮播图数据
const heroSlides = [
    {
        id: 1,
        title: '极速体验',
        highlight: '高端账号',
        subtitle: '安全稳定 | 登号器一键上号 | 24h售后保障',
        promo: '首单立减 ¥5，畅玩三角洲/暗区突围',
        image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2670&auto=format&fit=crop',
        link: '/search',
        buttonText: '立即选号'
    },
    {
        id: 2,
        title: '三角洲行动',
        highlight: '王牌战术号',
        subtitle: '满改枪械 + 顶配皮肤，限时折扣冲榜',
        promo: '本周热度 TOP 1，最高立减 30%',
        image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=2670&auto=format&fit=crop',
        link: '/search?game=三角洲行动',
        buttonText: '立即查看'
    },
    {
        id: 3,
        title: '暗区突围',
        highlight: '顶配仓库号',
        subtitle: '高物资价值 + 自由撤离权限',
        promo: '新用户专享 8 折优惠',
        image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=2670&auto=format&fit=crop',
        link: '/search?game=暗区突围',
        buttonText: '立即查看'
    }
];

// Fetch function
const fetchAccounts = async (): Promise<HomeAccount[]> => {
    const res = await api.get<ApiResponse<HomeAccount[]>>('/accounts');
    return res.data ?? [];
};

export default function Home() {
    const [activeSlide, setActiveSlide] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    const { data: accounts, isLoading, error } = useQuery<HomeAccount[]>({
        queryKey: ['accounts'],
        queryFn: fetchAccounts
    });

    // 自动轮播
    useEffect(() => {
        if (isPaused) return;
        const timer = setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % heroSlides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [isPaused]);

    const goToSlide = (index: number) => setActiveSlide(index);
    const prevSlide = () => setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
    const nextSlide = () => setActiveSlide((prev) => (prev + 1) % heroSlides.length);

    return (
        <div className="min-h-screen">

            {/* Hero Carousel */}
            <section
                className="relative bg-[#1C1917] h-[420px] overflow-hidden"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
            >
                {/* Slides */}
                {heroSlides.map((slide, index) => (
                    <div
                        key={slide.id}
                        className={`absolute inset-0 transition-opacity duration-700 ${
                            activeSlide === index ? 'opacity-100 z-10' : 'opacity-0 z-0'
                        }`}
                    >
                        {/* Background Image */}
                        <div
                            className="absolute inset-0 bg-cover bg-center transition-transform duration-[8000ms] ease-out"
                            style={{
                                backgroundImage: `url('${slide.image}')`,
                                opacity: 0.4,
                                transform: activeSlide === index ? 'scale(1.05)' : 'scale(1)'
                            }}
                        />
                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917] via-[#1C1917]/50 to-transparent" />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#1C1917]/80 via-transparent to-transparent" />

                        {/* Content */}
                        <div className="container mx-auto px-4 h-full flex flex-col justify-center relative z-10">
                            <h1 className="font-['Russo_One'] text-4xl sm:text-5xl md:text-6xl text-white mb-4 drop-shadow-2xl">
                                {slide.title}{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#CA8A04] to-yellow-300">
                                    {slide.highlight}
                                </span>
                            </h1>
                            <p className="text-gray-300 text-lg md:text-xl mb-2 max-w-2xl font-['Chakra_Petch']">
                                {slide.subtitle}
                            </p>
                            <p className="text-gray-400 text-base mb-8 max-w-2xl">
                                {slide.promo.split(/¥(\d+)/).map((part, i) =>
                                    i % 2 === 1 ? <span key={i} className="text-[#CA8A04] font-bold">¥{part}</span> : part
                                )}
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <Link
                                    href={slide.link}
                                    className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#CA8A04] to-yellow-600 text-white px-8 py-3 rounded-lg font-bold text-lg hover:from-yellow-600 hover:to-[#CA8A04] transition shadow-lg shadow-yellow-500/30 cursor-pointer"
                                >
                                    {slide.buttonText}
                                    <ArrowRight className="w-5 h-5" />
                                </Link>
                                <Link
                                    href="/owner"
                                    className="inline-flex items-center justify-center bg-white/10 backdrop-blur border border-white/20 text-white px-8 py-3 rounded-lg font-bold hover:bg-white/20 transition cursor-pointer"
                                >
                                    我是号主
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Navigation Arrows */}
                <button
                    onClick={prevSlide}
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/30 backdrop-blur border border-white/20 text-white hover:bg-black/50 hover:border-[#CA8A04] transition cursor-pointer flex items-center justify-center"
                    aria-label="上一张"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                    onClick={nextSlide}
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/30 backdrop-blur border border-white/20 text-white hover:bg-black/50 hover:border-[#CA8A04] transition cursor-pointer flex items-center justify-center"
                    aria-label="下一张"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>

                {/* Dots Indicator */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                    {heroSlides.map((slide, index) => (
                        <button
                            key={slide.id}
                            onClick={() => goToSlide(index)}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                                activeSlide === index
                                    ? 'w-8 bg-[#CA8A04]'
                                    : 'w-2 bg-white/40 hover:bg-white/60'
                            }`}
                            aria-label={`切换到第 ${index + 1} 张`}
                        />
                    ))}
                </div>

                {/* Progress Bar */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 z-20">
                    <div
                        className="h-full bg-[#CA8A04] transition-all duration-300"
                        style={{
                            width: `${((activeSlide + 1) / heroSlides.length) * 100}%`
                        }}
                    />
                </div>
            </section>

            {/* Game Categories - 与 Hero 重叠 */}
            <section className="container mx-auto px-4 -mt-16 relative z-20 mb-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* 三角洲行动 */}
                    <Link
                        href="/search?game=三角洲行动"
                        className="bg-[#1C1917] rounded-2xl p-1 shadow-2xl group cursor-pointer border border-[#CA8A04]/20 hover:border-[#CA8A04]/50 transition"
                    >
                        <div className="bg-gray-800 rounded-xl h-32 flex items-center overflow-hidden relative">
                            <div
                                className="absolute inset-0 bg-cover bg-center opacity-60 group-hover:opacity-80 transition group-hover:scale-105 duration-500"
                                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=900')" }}
                            />
                            <div className="relative z-10 p-6 w-full flex justify-between items-center">
                                <div>
                                    <h3 className="text-white text-2xl md:text-3xl font-['Russo_One'] italic">三角洲行动</h3>
                                    <p className="text-[#CA8A04] text-sm font-bold">DELTA FORCE</p>
                                </div>
                                <div className="text-right">
                                    <span className="block text-2xl font-bold text-white">1,234</span>
                                    <span className="text-gray-400 text-xs">在线账号</span>
                                </div>
                            </div>
                        </div>
                    </Link>

                    {/* 暗区突围 */}
                    <Link
                        href="/search?game=暗区突围"
                        className="bg-white rounded-2xl p-1 shadow-2xl group cursor-pointer border border-gray-200 hover:border-[#CA8A04]/50 transition"
                    >
                        <div className="bg-gray-100 rounded-xl h-32 flex items-center overflow-hidden relative">
                            <div
                                className="absolute inset-0 bg-cover bg-center opacity-80 group-hover:scale-105 duration-500 saturate-0 group-hover:saturate-100 transition"
                                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=900')" }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-gray-900/80 to-transparent" />
                            <div className="relative z-10 p-6 w-full flex justify-between items-center">
                                <div>
                                    <h3 className="text-white text-2xl md:text-3xl font-['Russo_One'] italic">暗区突围</h3>
                                    <p className="text-gray-300 text-sm font-bold">ARENA BREAKOUT</p>
                                </div>
                                <div className="text-right">
                                    <span className="block text-2xl font-bold text-white">856</span>
                                    <span className="text-gray-300 text-xs">在线账号</span>
                                </div>
                            </div>
                        </div>
                    </Link>
                </div>
            </section>

            {/* 热门推荐 - 原型风格 */}
            <section className="container mx-auto px-4 mb-20">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-['Russo_One'] text-gray-800 flex items-center gap-2">
                        <span className="w-2 h-8 bg-[#CA8A04] rounded-full"></span>
                        热门推荐
                    </h2>
                    <Link href="/search" className="text-[#CA8A04] font-bold text-sm hover:underline cursor-pointer">
                        查看全部 &gt;
                    </Link>
                </div>

                {isLoading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="bg-white rounded-xl shadow-lg overflow-hidden animate-pulse">
                                <div className="h-48 bg-gray-200" />
                                <div className="p-4 space-y-3">
                                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                                    <div className="h-6 bg-gray-200 rounded w-1/3" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {error && (
                    <div className="text-center py-20 text-red-500">加载失败，请检查后端服务是否启动</div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {accounts && accounts.map((acc) => (
                        <AccountCard
                            key={acc.id}
                            id={acc.id}
                            title={acc.title}
                            gameName={acc.gameName}
                            hourlyPrice={acc.hourlyPrice}
                            images={acc.images}
                            status={acc.status}
                            rating={acc.rating}
                            tags={acc.tags}
                        />
                    ))}

                    {/* Mock items if empty */}
                    {(!accounts || accounts.length === 0) && !isLoading && !error && (
                        <>
                            <AccountCard id={1} title="满级账号 | 32个皮肤 | 武器全解锁" gameName="三角洲行动" hourlyPrice={5.0} rating={4.9} tags={['满级', '全皮肤']} />
                            <AccountCard id={2} title="暗区突围 富豪仓库账号" gameName="暗区突围" hourlyPrice={8.5} rating={4.8} tags={['高物资', '自由撤离']} />
                            <AccountCard id={3} title="使命召唤 元数据装备号" gameName="使命召唤" hourlyPrice={15.0} rating={4.7} tags={['稀有皮肤']} />
                            <AccountCard id={4} title="无畏契约 电竞级高段账号" gameName="无畏契约" hourlyPrice={10.0} rating={4.9} tags={['高段位']} />
                        </>
                    )}
                </div>
            </section>
        </div>
    );
}
