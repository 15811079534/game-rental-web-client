'use client';

import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, Search } from 'lucide-react';
import AccountCard from '@/components/business/AccountCard';
import { getFavoriteAccounts, removeFavorite, type FavoriteAccount } from '@/lib/pending-api';

export default function FavoritesPage() {
    const queryClient = useQueryClient();
    const { data: favorites = [], isLoading, isError } = useQuery<FavoriteAccount[]>({
        queryKey: ['favorites'],
        queryFn: getFavoriteAccounts
    });

    const removeMutation = useMutation({
        mutationFn: removeFavorite,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites'] })
    });

    const showEmpty = !isLoading && favorites.length === 0;

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-20">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
                    <div>
                        <div className="text-sm font-bold text-[#CA8A04] tracking-wider">我的收藏</div>
                        <h1 className="font-['Russo_One'] text-3xl md:text-4xl text-gray-900 mt-2">收藏账号清单</h1>
                        <p className="text-gray-500 text-sm mt-3 font-chakra">
                            快速对比收藏账号，随时开始租用。
                        </p>
                    </div>
                    <Link
                        href="/search"
                        className="text-sm font-bold text-gray-500 hover:text-[#CA8A04] flex items-center gap-2 cursor-pointer"
                    >
                        <Search className="w-4 h-4" /> 去搜索更多账号
                    </Link>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((item) => (
                            <div key={item} className="bg-white rounded-xl h-72 animate-pulse shadow-sm p-4">
                                <div className="bg-gray-200 h-40 rounded-lg mb-4"></div>
                                <div className="bg-gray-200 h-6 w-3/4 mb-2 rounded"></div>
                                <div className="bg-gray-200 h-4 w-1/2 rounded"></div>
                            </div>
                        ))}
                    </div>
                ) : isError ? (
                    <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center text-gray-500">
                        <Heart className="w-12 h-12 mx-auto mb-4 text-[#CA8A04]" />
                        <p className="font-bold text-gray-800 mb-2">收藏加载失败</p>
                        <p className="text-sm text-gray-500">请稍后重试或检查登录状态。</p>
                    </div>
                ) : !showEmpty ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {favorites.map((acc) => (
                            <div key={acc.id} className="relative">
                                <AccountCard
                                    id={acc.id}
                                    title={acc.title}
                                    gameName={acc.gameName}
                                    hourlyPrice={acc.hourlyPrice}
                                    images={acc.images}
                                />
                                <button
                                    type="button"
                                    onClick={(event) => {
                                        event.preventDefault();
                                        event.stopPropagation();
                                        removeMutation.mutate(acc.id);
                                    }}
                                    className="absolute top-3 right-3 bg-white/90 text-gray-600 text-xs font-bold px-2 py-1 rounded shadow hover:text-red-500 transition cursor-pointer"
                                >
                                    取消收藏
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center text-gray-500">
                        <Heart className="w-12 h-12 mx-auto mb-4 text-[#CA8A04]" />
                        <p className="font-bold text-gray-800 mb-2">暂无收藏账号</p>
                        <p className="text-sm text-gray-500">去首页挑选心仪账号后添加收藏。</p>
                    </div>
                )}
            </div>
        </div>
    );
}
