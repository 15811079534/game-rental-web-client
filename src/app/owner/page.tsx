'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AccountCard from '@/components/business/AccountCard';
import { Ghost, LineChart, Pencil, Plus, Trash2, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import { ApiResponse, GameAccount } from '@/types';
import { getOwnerEarningsSummary, getOwnerEarningsTrend, offlineAccount, updateAccount, withdrawBalance, type OwnerEarningsSummary } from '@/lib/pending-api';

export default function OwnerDashboard() {
    const { user, isHydrated } = useAuthStore();
    const router = useRouter();
    const [trendRange, setTrendRange] = useState<'week' | 'month'>('week');
    const queryClient = useQueryClient();

    const fetchBalance = async (): Promise<number> => {
        const res = await api.get<ApiResponse<number>>('/wallet/balance');
        return res.data ?? 0;
    };

    const { data: balance } = useQuery<number>({
        queryKey: ['wallet-balance', user?.id],
        queryFn: fetchBalance,
        enabled: !!user
    });

    const fetchSummary = async (): Promise<OwnerEarningsSummary> => getOwnerEarningsSummary();

    const { data: summaryData, isLoading: summaryLoading, isError: summaryError } = useQuery<OwnerEarningsSummary>({
        queryKey: ['owner-summary', user?.id],
        queryFn: fetchSummary,
        enabled: !!user
    });

    const fetchTrend = async (): Promise<number[]> => getOwnerEarningsTrend(trendRange);

    const { data: trendData, isLoading: trendLoading, isError: trendError } = useQuery<number[]>({
        queryKey: ['owner-trend', user?.id, trendRange],
        queryFn: fetchTrend,
        enabled: !!user
    });

    const withdrawMutation = useMutation({
        mutationFn: withdrawBalance,
        onSuccess: () => {
            toast.success('提现申请已提交，预计 1-3 日到账');
            queryClient.invalidateQueries({ queryKey: ['wallet-balance', user?.id] });
        },
        onError: () => toast.error('提现失败，请稍后重试')
    });

    const summary = summaryData ?? {
        todayEarnings: 0,
        totalEarnings: 0,
        rentingCount: 0,
        pendingSettlementCount: 0
    };
    const trendValues = trendData ?? [];
    const maxTrend = trendValues.length > 0 ? Math.max(...trendValues, 1) : 1;
    const availableBalance = balance ?? 0;

    useEffect(() => {
        if (isHydrated && !user) router.push('/auth/login');
    }, [isHydrated, user, router]);

    const fetchMyAccounts = async (): Promise<GameAccount[]> => {
        const res = await api.get<ApiResponse<GameAccount[]>>('/accounts/my');
        return res.data ?? [];
    };

    const { data: accounts, isLoading } = useQuery<GameAccount[]>({
        queryKey: ['my-accounts', user?.id],
        queryFn: fetchMyAccounts,
        enabled: !!user
    });

    const updateAccountMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number; payload: Partial<GameAccount> }) => updateAccount(id, payload),
        onSuccess: () => {
            toast.success('账号已更新');
            queryClient.invalidateQueries({ queryKey: ['my-accounts', user?.id] });
        },
        onError: () => toast.error('更新失败，请稍后重试')
    });

    const offlineMutation = useMutation({
        mutationFn: offlineAccount,
        onSuccess: () => {
            toast.success('账号已下架');
            queryClient.invalidateQueries({ queryKey: ['my-accounts', user?.id] });
        },
        onError: () => toast.error('下架失败，请稍后重试')
    });

    const rentingCount = summaryData?.rentingCount
        ?? (accounts?.filter((account) => account.status === 'RENTED').length || 0);
    const totalEarningsLabel = summary.totalEarnings.toLocaleString();

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-20">
            <div className="container mx-auto px-4">

                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="font-['Russo_One'] text-3xl font-bold text-gray-900">我的闲置账号</h1>
                        <p className="text-gray-500 mt-1">管理您发布的账号，让闲置资产产生价值</p>
                    </div>
                    <Link
                        href="/owner/publish"
                        className="bg-[#1C1917] text-white px-6 py-3 rounded-lg font-bold hover:bg-black transition flex items-center gap-2 shadow-lg cursor-pointer"
                    >
                        <Plus className="w-4 h-4" /> 发布新账号
                    </Link>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-10">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                        <div className="flex items-center gap-3 text-gray-900 font-bold">
                            <div className="flex items-center gap-2">
                                <Wallet className="w-5 h-5 text-[#CA8A04]" />
                                收益概览
                            </div>
                            {summaryLoading && <span className="text-xs text-gray-400 font-normal">加载中...</span>}
                            {summaryError && <span className="text-xs text-red-500 font-normal">加载失败</span>}
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                const input = window.prompt('请输入提现金额', availableBalance.toFixed(2));
                                if (!input) return;
                                const amount = Number(input);
                                if (Number.isNaN(amount) || amount <= 0) {
                                    toast.error('请输入正确的金额');
                                    return;
                                }
                                if (amount > availableBalance) {
                                    toast.error('余额不足');
                                    return;
                                }
                                withdrawMutation.mutate(amount);
                            }}
                            className="bg-[#CA8A04] text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-yellow-600 transition cursor-pointer"
                        >
                            申请提现
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                            <div className="text-gray-500 text-sm font-bold mb-1">今日收益</div>
                            <div className="text-2xl font-['Russo_One'] text-[#CA8A04]">¥{summary.todayEarnings.toFixed(2)}</div>
                        </div>
                        <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                            <div className="text-gray-500 text-sm font-bold mb-1">历史总收益</div>
                            <div className="text-2xl font-['Russo_One'] text-gray-900">¥{totalEarningsLabel}</div>
                        </div>
                        <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                            <div className="text-gray-500 text-sm font-bold mb-1">可提现余额</div>
                            <div className="text-2xl font-['Russo_One'] text-gray-900">¥{availableBalance.toFixed(2)}</div>
                        </div>
                        <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                            <div className="text-gray-500 text-sm font-bold mb-1">正在出租</div>
                            <div className="text-2xl font-['Russo_One'] text-gray-900">
                                {rentingCount}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-10">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                        <div>
                            <div className="flex items-center gap-3 text-gray-900 font-bold">
                                <div className="flex items-center gap-2">
                                    <LineChart className="w-5 h-5 text-[#CA8A04]" />
                                    收益趋势
                                </div>
                                {trendLoading && <span className="text-xs text-gray-400 font-normal">加载中...</span>}
                                {trendError && <span className="text-xs text-red-500 font-normal">加载失败</span>}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">最近{trendRange === 'week' ? '7' : '12'}期收益走势</div>
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setTrendRange('week')}
                                className={`px-4 py-2 rounded-full text-sm font-bold transition cursor-pointer ${trendRange === 'week' ? 'bg-[#1C1917] text-white' : 'bg-gray-100 text-gray-600 hover:text-[#CA8A04]'}`}
                            >
                                周
                            </button>
                            <button
                                type="button"
                                onClick={() => setTrendRange('month')}
                                className={`px-4 py-2 rounded-full text-sm font-bold transition cursor-pointer ${trendRange === 'month' ? 'bg-[#1C1917] text-white' : 'bg-gray-100 text-gray-600 hover:text-[#CA8A04]'}`}
                            >
                                月
                            </button>
                        </div>
                    </div>

                    {trendLoading ? (
                        <div className="h-44 flex items-center justify-center text-gray-400">加载中...</div>
                    ) : trendError ? (
                        <div className="h-44 flex items-center justify-center text-red-500">趋势加载失败</div>
                    ) : trendValues.length === 0 ? (
                        <div className="h-44 flex items-center justify-center text-gray-400">暂无收益趋势数据</div>
                    ) : (
                        <div className="h-44 flex items-end gap-3">
                            {trendValues.map((value, index) => (
                                <div key={`${trendRange}-${index}`} className="flex-1 flex flex-col items-center gap-2">
                                    <div
                                        className="w-full rounded-t-lg bg-gradient-to-b from-[#CA8A04] to-[#1C1917]"
                                        style={{ height: `${(value / maxTrend) * 100}%` }}
                                    />
                                    <div className="text-[10px] text-gray-400">
                                        {trendRange === 'week' ? `D${index + 1}` : `W${index + 1}`}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Account List */}
                {isLoading ? (
                    <div className="text-center py-20 text-gray-500">加载中...</div>
                ) : (
                    <>
                        {accounts && accounts.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                {accounts.map((acc) => (
                                    <div key={acc.id} className="relative group">
                                        <AccountCard
                                            id={acc.id}
                                            title={acc.title}
                                            gameName={acc.gameName}
                                            hourlyPrice={acc.hourlyPrice}
                                            images={acc.images}
                                            status={acc.status}
                                            rating={acc.rating}
                                            tags={acc.tags}
                                        />
                                        {/* Overlay Actions */}
                                        <div className="absolute top-2 right-2 flex gap-2">
                                            <button
                                                onClick={() => {
                                                    const title = window.prompt('修改标题', acc.title);
                                                    if (title === null) return;
                                                    if (!title.trim()) {
                                                        toast.error('标题不能为空');
                                                        return;
                                                    }
                                                    const priceInput = window.prompt('修改时租价格', String(acc.hourlyPrice));
                                                    if (priceInput === null) return;
                                                    const price = Number(priceInput);
                                                    if (Number.isNaN(price) || price <= 0) {
                                                        toast.error('请输入正确的价格');
                                                        return;
                                                    }
                                                    updateAccountMutation.mutate({
                                                        id: acc.id,
                                                        payload: { title: title.trim(), hourlyPrice: price }
                                                    });
                                                }}
                                                className="bg-white/90 p-2 rounded-full shadow hover:bg-white text-gray-700 text-sm cursor-pointer"
                                                title="编辑"
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => {
                                                    if (window.confirm('确认下架该账号？')) {
                                                        offlineMutation.mutate(acc.id);
                                                    }
                                                }}
                                                className="bg-white/90 p-2 rounded-full shadow hover:bg-white text-red-500 text-sm cursor-pointer"
                                                title="下架"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-xl p-20 text-center border-dashed border-2 border-gray-200">
                                <div className="text-gray-200 mb-4 flex justify-center">
                                    <Ghost className="w-12 h-12" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">暂无发布账号</h3>
                                <p className="text-gray-500 mb-6">您还没有发布任何账号，快去赚钱吧！</p>
                                <Link
                                    href="/owner/publish"
                                    className="text-[#CA8A04] font-bold hover:underline cursor-pointer"
                                >
                                    立即发布 &rarr;
                                </Link>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
