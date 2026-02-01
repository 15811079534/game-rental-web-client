'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { Flag, Heart, ShieldCheck, Star } from 'lucide-react';
import Image from 'next/image';
import type { ApiResponse, GameAccount } from '@/types';
import { addFavorite, removeFavorite, reportAccount } from '@/lib/pending-api';

type AccountDetail = GameAccount & {
    ownerCreditScore?: number;
    creditScore?: number;
};

type CreateOrderPayload = {
    accountId: number;
    durationHours: number;
};

type CreateOrderResponse = {
    id: number;
};

const fetchDetail = async (id: string): Promise<AccountDetail> => {
    const res = await api.get<ApiResponse<AccountDetail>>(`/accounts/${id}`);
    return res.data;
};

const createOrder = async (data: CreateOrderPayload): Promise<CreateOrderResponse> => {
    const res = await api.post<ApiResponse<CreateOrderResponse>>('/orders', data);
    return res.data;
};

export default function AccountDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user } = useAuthStore();

    const [hours, setHours] = useState(1);
    const [submitting, setSubmitting] = useState(false);
    const [isFavorited, setIsFavorited] = useState(false);

    const { data: account, isLoading, error } = useQuery({
        queryKey: ['account', id],
        queryFn: () => fetchDetail(id as string),
        enabled: !!id
    });

    const mutation = useMutation({
        mutationFn: createOrder,
        onSuccess: (order) => {
            router.push(`/payment/${order.id}`);
        },
        onError: (err: unknown) => {
            const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
            alert(message || '创建订单失败');
            setSubmitting(false);
        }
    });

    const handleRent = () => {
        if (!user) {
            router.push(`/auth/login?redirect=/accounts/${id}`);
            return;
        }
        setSubmitting(true);
        mutation.mutate({
            accountId: Number(id),
            durationHours: hours
        });
    };

    const handleFavoriteToggle = async () => {
        const nextValue = !isFavorited;
        setIsFavorited(nextValue);
        try {
            if (nextValue) {
                await addFavorite(Number(id));
            } else {
                await removeFavorite(Number(id));
            }
        } catch {
            setIsFavorited(!nextValue);
            alert('收藏操作失败，请稍后重试');
        }
    };

    const handleReport = async () => {
        try {
            await reportAccount(Number(id));
            alert('举报已提交');
        } catch {
            alert('举报提交失败，请稍后重试');
        }
    };

    if (isLoading) return <div className="text-center py-20">加载中...</div>;
    if (error || !account) return <div className="text-center py-20 text-red-500">账号不存在</div>;

    const bgImage = account.images?.[0] || 'https://via.placeholder.com/800x400';
    const ownerCreditScore = account.ownerCreditScore ?? account.creditScore ?? 4.8;
    const ratingLabel = typeof account.rating === 'number' ? account.rating.toFixed(1) : '暂无评分';
    const rentalRules = account.rentalRules
        ? account.rentalRules.split('\n').map((rule) => rule.trim()).filter(Boolean)
        : [
            '禁止使用外挂或第三方软件',
            '禁止修改账号设置或隐私信息',
            '押金将在租期正常结束后自动退还'
        ];
    const tagList = (account.tags && account.tags.length > 0) ? account.tags : [];
    const extraTags = [account.accountType, account.assetValue, account.escapePermission].filter((item) => !!item) as string[];

    return (
        <div className="min-h-screen pb-20">
            {/* Header / Gallery */}
            <div className="h-96 md:h-[500px] bg-gray-900 relative">
                <Image
                    src={bgImage}
                    alt={account.title}
                    fill
                    sizes="100vw"
                    className="object-cover opacity-60"
                    priority
                    unoptimized={bgImage.startsWith('http')}
                />
                <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-[#1C1917] to-transparent h-32"></div>
                <div className="absolute bottom-10 left-0 container mx-auto px-4">
                    <div className="bg-[#CA8A04] text-white text-xs font-bold px-3 py-1 rounded inline-block mb-3">
                        {account.gameName}
                    </div>
                    <h1 className="font-['Russo_One'] text-3xl md:text-5xl text-white mb-2">{account.title}</h1>
                    <p className="text-gray-300 max-w-2xl text-sm md:text-base">{account.description}</p>
                    {(tagList.length > 0 || extraTags.length > 0) && (
                        <div className="flex flex-wrap gap-2 mt-4">
                            {tagList.map((tag) => (
                                <span
                                    key={tag}
                                    className="bg-white/10 text-white text-[10px] px-2 py-1 rounded border border-white/10"
                                >
                                    {tag}
                                </span>
                            ))}
                            {extraTags.map((tag) => (
                                <span
                                    key={tag}
                                    className="bg-white/10 text-white text-[10px] px-2 py-1 rounded border border-white/10"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="container mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left: Info */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                        <h3 className="font-bold text-lg border-l-4 border-[#CA8A04] pl-3 mb-4">账号信息</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div className="bg-gray-50 p-3 rounded">
                                <span className="block text-gray-500 text-xs">等级</span>
                                <span className="font-bold">{account.level || '未知'}</span>
                            </div>
                            <div className="bg-gray-50 p-3 rounded">
                                <span className="block text-gray-500 text-xs">评分</span>
                                <span className="font-bold flex items-center gap-1 text-[#CA8A04]">
                                    <Star className="w-3.5 h-3.5" />
                                    {ratingLabel}
                                </span>
                            </div>
                            <div className="bg-gray-50 p-3 rounded">
                                <span className="block text-gray-500 text-xs">租用次数</span>
                                <span className="font-bold">{account.rentCount ?? 0} 次</span>
                            </div>
                            <div className="bg-gray-50 p-3 rounded">
                                <span className="block text-gray-500 text-xs">押金比例</span>
                                <span className="font-bold">{account.depositRatio ?? 0}%</span>
                            </div>
                        </div>
                        {(account.accountType || account.assetValue || account.escapePermission) && (
                            <div className="mt-4 flex flex-wrap gap-2 text-xs">
                                {account.accountType && (
                                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                        账号类型: {account.accountType}
                                    </span>
                                )}
                                {account.assetValue && (
                                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                        资产价值: {account.assetValue}
                                    </span>
                                )}
                                {account.escapePermission && (
                                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                        自由撤离: {account.escapePermission}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                        <h3 className="font-bold text-lg border-l-4 border-[#CA8A04] pl-3 mb-4">号主信用</h3>
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center text-[#CA8A04] font-bold">
                                    {String(ownerCreditScore).slice(0, 1)}
                                </div>
                                <div>
                                    <div className="font-bold text-gray-900">号主信用分</div>
                                    <div className="text-sm text-gray-500">近 30 天订单评价综合评分</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-[#CA8A04] font-bold text-lg">
                                <ShieldCheck className="w-5 h-5" />
                                {ownerCreditScore} / 5.0
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                        <h3 className="font-bold text-lg border-l-4 border-[#CA8A04] pl-3 mb-4">租号须知</h3>
                        <ul className="list-disc pl-5 text-sm text-gray-600 space-y-2">
                            {rentalRules.map((rule) => (
                                <li key={rule}>{rule}</li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right: Action */}
                <div className="relative">
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 sticky top-24">
                        <div className="flex justify-between items-end border-b border-gray-100 pb-4 mb-4">
                            <div>
                                <span className="text-3xl font-bold text-[#CA8A04]">¥{account.hourlyPrice}</span>
                                <span className="text-gray-400 text-sm"> / 小时</span>
                            </div>
                            <div className="text-xs text-gray-500">押金: ¥{account.deposit}</div>
                        </div>

                        <div className="flex gap-3 mb-6">
                            <button
                                type="button"
                                onClick={handleFavoriteToggle}
                                className={`flex-1 border px-3 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${isFavorited ? 'border-[#CA8A04] text-[#CA8A04] bg-[#CA8A04]/10' : 'border-gray-200 text-gray-600 hover:border-[#CA8A04] hover:text-[#CA8A04]'}`}
                            >
                                <Heart className="w-4 h-4" />
                                {isFavorited ? '已收藏' : '收藏'}
                            </button>
                            <button
                                type="button"
                                onClick={handleReport}
                                className="flex-1 border border-gray-200 px-3 py-2 rounded-lg text-sm font-bold text-gray-600 flex items-center justify-center gap-2 hover:border-red-400 hover:text-red-500 transition cursor-pointer"
                            >
                                <Flag className="w-4 h-4" />
                                举报
                            </button>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-bold text-gray-700 mb-2">租用时长（小时）</label>
                            <div className="flex items-center gap-3">
                                <button className="bg-gray-100 px-3 py-1 rounded hover:bg-gray-200 cursor-pointer" onClick={() => setHours(Math.max(1, hours - 1))}>-</button>
                                <span className="font-bold w-8 text-center">{hours}</span>
                                <button className="bg-gray-100 px-3 py-1 rounded hover:bg-gray-200 cursor-pointer" onClick={() => setHours(hours + 1)}>+</button>
                            </div>
                        </div>

                        <div className="bg-gray-50 p-3 rounded mb-6 text-sm flex justify-between">
                            <span>合计</span>
                            <span className="font-bold">¥{(account.hourlyPrice * hours).toFixed(2)}</span>
                        </div>

                        <button
                            onClick={handleRent}
                            disabled={submitting || account.status !== 'ACTIVE'}
                            className="w-full bg-[#1C1917] text-white font-bold py-4 rounded-lg hover:bg-black transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                            {account.status === 'ACTIVE'
                                ? (submitting ? '创建订单中...' : '立即租号')
                                : `不可租用 (${account.status})`}
                        </button>

                        <p className="text-center text-xs text-gray-400 mt-3">10分钟内可免费取消</p>
                    </div>
                </div>

            </div>
        </div>
    );
}
