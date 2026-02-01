'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ApiResponse, GameAccount, Order } from '@/types';
import Link from 'next/link';
import CredentialsModal from '@/components/business/CredentialsModal';
import { CheckCircle2, ChevronRight, Heart, Inbox, Info, KeyRound, Settings, UserRound, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { cancelOrder, completeOrder, createDispute, extendOrder, getFavoriteAccounts, getOwnerEarningsSummary, getOwnerOrders, rechargeBalance, type FavoriteAccount, type OwnerEarningsSummary, type OwnerOrder } from '@/lib/pending-api';

export default function ProfilePage() {
    const { user, isHydrated } = useAuthStore();
    const router = useRouter();
    const [selectedOrder, setSelectedOrder] = useState<number | null>(null);
    const [profileMode, setProfileMode] = useState<'renter' | 'owner'>('renter');
    const queryClient = useQueryClient();

    // Redirect if not logged in
    useEffect(() => {
        if (isHydrated && !user) {
            router.push('/auth/login');
        }
    }, [user, isHydrated, router]);

    const fetchMyOrders = async (): Promise<Order[]> => {
        if (!user) return [];
        const res = await api.get<ApiResponse<Order[]>>('/orders/my');
        return res.data ?? [];
    };

    const { data: orders, isLoading } = useQuery<Order[]>({
        queryKey: ['my-orders', user?.id],
        queryFn: fetchMyOrders,
        enabled: !!user
    });

    const completeMutation = useMutation({
        mutationFn: completeOrder,
        onSuccess: () => {
            toast.success('订单已完成');
            queryClient.invalidateQueries({ queryKey: ['my-orders', user?.id] });
            queryClient.invalidateQueries({ queryKey: ['owner-summary', user?.id] });
        },
        onError: () => toast.error('操作失败')
    });

    const cancelMutation = useMutation({
        mutationFn: cancelOrder,
        onSuccess: () => {
            toast.success('订单已取消');
            queryClient.invalidateQueries({ queryKey: ['my-orders', user?.id] });
        },
        onError: () => toast.error('取消失败')
    });

    const disputeMutation = useMutation({
        mutationFn: createDispute,
        onSuccess: () => {
            toast.success('纠纷已提交');
            queryClient.invalidateQueries({ queryKey: ['my-orders', user?.id] });
        },
        onError: () => toast.error('提交失败，请稍后重试')
    });

    const fetchBalance = async (): Promise<number> => {
        const res = await api.get<ApiResponse<number>>('/wallet/balance');
        return res.data ?? 0;
    };

    const { data: balance } = useQuery<number>({
        queryKey: ['wallet-balance', user?.id],
        queryFn: fetchBalance,
        enabled: !!user
    });

    const fetchOwnerOrders = async (): Promise<OwnerOrder[]> => getOwnerOrders();

    const { data: ownerOrders = [], isLoading: ownerOrdersLoading, isError: ownerOrdersError } = useQuery<OwnerOrder[]>({
        queryKey: ['owner-orders', user?.id],
        queryFn: fetchOwnerOrders,
        enabled: !!user && profileMode === 'owner'
    });

    const { data: ownerSummary } = useQuery<OwnerEarningsSummary>({
        queryKey: ['owner-summary-mini', user?.id],
        queryFn: () => getOwnerEarningsSummary(),
        enabled: !!user && profileMode === 'owner'
    });

    const fetchOwnerAccounts = async (): Promise<GameAccount[]> => {
        const res = await api.get<ApiResponse<GameAccount[]>>('/accounts/my');
        return res.data ?? [];
    };

    const { data: ownerAccounts = [] } = useQuery<GameAccount[]>({
        queryKey: ['owner-accounts-mini', user?.id],
        queryFn: fetchOwnerAccounts,
        enabled: !!user && profileMode === 'owner'
    });

    const { data: favorites = [] } = useQuery<FavoriteAccount[]>({
        queryKey: ['favorites-mini', user?.id],
        queryFn: getFavoriteAccounts,
        enabled: !!user && profileMode === 'renter'
    });

    if (!isHydrated) return null;
    if (!user) return null;

    const balanceAmount = balance ?? 0;
    const showOwnerEmpty = !ownerOrdersLoading && !ownerOrdersError && ownerOrders.length === 0;

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PENDING': return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs">待支付</span>;
            case 'PAID': return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">已支付</span>;
            case 'RENTING': return <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs border border-blue-200 animate-pulse">租用中</span>; // 模拟上号就是开始租用
            case 'COMPLETED': return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">已完成</span>;
            case 'DISPUTE': return <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs">纠纷中</span>;
            case 'CANCELLED': return <span className="px-2 py-1 bg-gray-100 text-gray-500 rounded text-xs">已取消</span>;
            case 'REFUNDED': return <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">已退款</span>;
            default: return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">{status}</span>;
        }
    };

    const getOwnerBadge = (status: string) => {
        switch (status) {
            case 'PENDING_SHIP':
                return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs">待发货</span>;
            case 'RENTING':
                return <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs border border-blue-200">租赁中</span>;
            case 'SETTLED':
                return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">已结算</span>;
            default:
                return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">{status}</span>;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-20">
            <div className="container mx-auto px-4 max-w-4xl">

                {/* Header Profile Card */}
                <div className="bg-white rounded-xl shadow-sm p-8 mb-8 flex flex-col md:flex-row items-center gap-6 border border-gray-100">
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-lg relative">
                        <Image
                            src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user.nickname}`}
                            alt="avatar"
                            fill
                            sizes="96px"
                            className="object-cover"
                            unoptimized
                        />
                    </div>
                    <div className="text-center md:text-left flex-grow">
                        <h1 className="text-2xl font-bold text-gray-900">{user.nickname}</h1>
                        <p className="text-gray-500">用户ID: {user.id}</p>
                        <div className="mt-2 flex gap-3 justify-center md:justify-start">
                            <span className="bg-[#CA8A04]/10 text-[#CA8A04] px-3 py-1 rounded-full text-xs font-bold">
                                {user.role === 'ADMIN' ? '管理员' : '普通用户'}
                            </span>
                            {user.isVerified && (
                                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> 已实名
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <button className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-sm cursor-pointer">编辑资料</button>
                        <button
                            onClick={() => { useAuthStore.getState().logout(); router.push('/auth/login'); }}
                            className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 text-sm cursor-pointer"
                        >
                            退出登录
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm text-gray-500 flex items-center gap-2">
                            <UserRound className="w-4 h-4 text-[#CA8A04]" /> 身份切换
                        </span>
                        <button
                            type="button"
                            onClick={() => setProfileMode('renter')}
                            className={`px-4 py-2 rounded-full text-sm font-bold transition cursor-pointer ${profileMode === 'renter' ? 'bg-[#1C1917] text-white' : 'bg-gray-100 text-gray-600 hover:text-[#CA8A04]'}`}
                        >
                            租客模式
                        </button>
                        <button
                            type="button"
                            onClick={() => setProfileMode('owner')}
                            className={`px-4 py-2 rounded-full text-sm font-bold transition cursor-pointer ${profileMode === 'owner' ? 'bg-[#1C1917] text-white' : 'bg-gray-100 text-gray-600 hover:text-[#CA8A04]'}`}
                        >
                            号主模式
                        </button>
                    </div>
                </div>

                {profileMode === 'owner' ? (
                    <>
                        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h2 className="font-bold text-lg text-gray-800">号主中心</h2>
                                <Link href="/owner" className="text-sm font-bold text-[#CA8A04] hover:text-yellow-600 flex items-center gap-2 cursor-pointer">
                                    管理账号
                                </Link>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                                    <div className="text-xs text-gray-500">我的账号</div>
                                    <div className="text-2xl font-bold text-gray-900 mt-2">{ownerAccounts.length}</div>
                                </div>
                                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                                    <div className="text-xs text-gray-500">正在出租</div>
                                    <div className="text-2xl font-bold text-gray-900 mt-2">
                                        {ownerSummary?.rentingCount ?? ownerAccounts.filter((acc) => acc.status === 'RENTED').length}
                                    </div>
                                </div>
                                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                                    <div className="text-xs text-gray-500">待结算订单</div>
                                    <div className="text-2xl font-bold text-gray-900 mt-2">{ownerSummary?.pendingSettlementCount ?? 0}</div>
                                </div>
                            </div>
                            <div className="p-6 border-t border-gray-100 flex flex-wrap gap-3">
                                <Link
                                    href="/owner/publish"
                                    className="bg-[#1C1917] text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-black transition cursor-pointer"
                                >
                                    发布新账号
                                </Link>
                                <Link
                                    href="/owner"
                                    className="border border-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-50 transition cursor-pointer"
                                >
                                    查看收益
                                </Link>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 mt-6">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h2 className="font-bold text-lg text-gray-800">出租订单管理</h2>
                                {ownerOrdersError && <span className="text-xs text-red-500">加载失败</span>}
                            </div>
                            {ownerOrdersLoading ? (
                                <div className="p-8 text-center text-gray-400">加载中...</div>
                            ) : ownerOrdersError ? (
                                <div className="p-8 text-center text-red-500">出租订单加载失败，请稍后重试。</div>
                            ) : showOwnerEmpty ? (
                                <div className="p-8 text-center text-gray-400">暂无出租订单</div>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {ownerOrders.map((order) => (
                                        <div key={order.id} className="p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                            <div>
                                                <div className="text-xs text-gray-500 mb-1">订单号: {order.id}</div>
                                                <h3 className="font-bold text-gray-900">{order.title}</h3>
                                                <div className="text-sm text-gray-500 mt-1">租金: ¥{order.amount.toFixed(2)}</div>
                                            </div>
                                            {getOwnerBadge(order.status)}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
                                <div>
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <Heart className="w-4 h-4 text-[#CA8A04]" /> 我的收藏
                                    </div>
                                    <div className="text-2xl font-bold text-gray-900 mt-2">{favorites.length}</div>
                                    <div className="text-xs text-gray-500 mt-1">已关注账号</div>
                                </div>
                                <Link
                                    href="/favorites"
                                    className="text-sm font-bold text-[#CA8A04] hover:text-yellow-600 flex items-center gap-1 cursor-pointer"
                                >
                                    查看收藏 <ChevronRight className="w-4 h-4" />
                                </Link>
                            </div>
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
                                <div>
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <Wallet className="w-4 h-4 text-[#CA8A04]" /> 账户余额
                                    </div>
                                    <div className="text-2xl font-bold text-gray-900 mt-2">¥{balanceAmount.toFixed(2)}</div>
                                    <div className="text-xs text-gray-500 mt-1">租金余额可用于抵扣</div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const input = window.prompt('请输入充值金额', '100');
                                        if (!input) return;
                                        const amount = Number(input);
                                        if (Number.isNaN(amount) || amount <= 0) {
                                            toast.error('请输入正确的金额');
                                            return;
                                        }
                                        rechargeBalance(amount)
                                            .then(() => {
                                                toast.success('充值成功');
                                                queryClient.invalidateQueries({ queryKey: ['wallet-balance', user?.id] });
                                            })
                                            .catch(() => toast.error('充值失败，请稍后重试'));
                                    }}
                                    className="bg-[#1C1917] text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-black transition cursor-pointer"
                                >
                                    充值
                                </button>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h2 className="font-bold text-lg text-gray-800">我的租号订单</h2>
                            </div>

                            {isLoading ? (
                                <div className="p-10 text-center text-gray-500">加载订单中...</div>
                            ) : orders && orders.length > 0 ? (
                                <div className="divide-y divide-gray-100">
                                    {orders.map((order: Order) => (
                                        <div key={order.id} className="p-6 hover:bg-gray-50 transition">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <div className="text-xs text-gray-500 mb-1">订单号: {order.orderNo}</div>
                                                    <h3 className="font-bold text-gray-900 text-lg">{order.accountTitle}</h3>
                                                </div>
                                                {getStatusBadge(order.status)}
                                            </div>

                                            <div className="flex justify-between items-end">
                                                <div className="text-sm text-gray-600 space-y-1">
                                                    <div>总金额: <span className="font-bold text-[#CA8A04]">¥{order.totalAmount}</span></div>
                                                    <div>
                                                        创建时间: {order.createdAt || order.startTime
                                                            ? new Date(order.createdAt || order.startTime || '').toLocaleString()
                                                            : '—'}
                                                    </div>
                                                </div>

                                                <div className="flex gap-3">
                                                    {order.status === 'PENDING' && (
                                                        <Link
                                                            href={`/payment/${order.id}`}
                                                            className="bg-[#CA8A04] text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-yellow-600 shadow-sm cursor-pointer"
                                                        >
                                                            去支付
                                                        </Link>
                                                    )}
                                                    {order.status === 'PENDING' && (
                                                        <button
                                                            onClick={() => {
                                                                if (window.confirm('确认取消该订单？')) {
                                                                    cancelMutation.mutate(order.id);
                                                                }
                                                            }}
                                                            className="border border-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 cursor-pointer"
                                                        >
                                                            取消订单
                                                        </button>
                                                    )}

                                                    {(order.status === 'PAID' || order.status === 'RENTING') && (
                                                        <button
                                                            onClick={() => setSelectedOrder(order.id)}
                                                            className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-black shadow-sm flex items-center gap-2 cursor-pointer"
                                                        >
                                                            <KeyRound className="w-4 h-4" /> 上号器
                                                        </button>
                                                    )}

                                                    {(order.status === 'PAID' || order.status === 'RENTING') && (
                                                        <button
                                                            onClick={() => {
                                                                if (window.confirm('确认完成订单并结束租用？')) {
                                                                    completeMutation.mutate(order.id);
                                                                }
                                                            }}
                                                            className="border border-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 cursor-pointer"
                                                        >
                                                            完成订单
                                                        </button>
                                                    )}

                                                    {(order.status === 'RENTING' || order.status === 'PAID') && (
                                                        <button
                                                            onClick={() => {
                                                                const input = window.prompt('请输入续租小时数', '1');
                                                                if (!input) return;
                                                                const hours = Number(input);
                                                                if (Number.isNaN(hours) || hours <= 0) {
                                                                    toast.error('请输入正确的时长');
                                                                    return;
                                                                }
                                                                extendOrder({ orderId: order.id, durationHours: hours })
                                                                    .then(() => {
                                                                        toast.success('续租成功');
                                                                        queryClient.invalidateQueries({ queryKey: ['my-orders', user?.id] });
                                                                    })
                                                                    .catch(() => toast.error('续租失败，请稍后重试'));
                                                            }}
                                                            className="border border-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 cursor-pointer"
                                                        >
                                                            申请续租
                                                        </button>
                                                    )}

                                                    {(order.status === 'PAID' || order.status === 'RENTING' || order.status === 'COMPLETED') && (
                                                        <button
                                                            onClick={() => {
                                                                const reason = window.prompt('请输入纠纷原因');
                                                                if (!reason || !reason.trim()) {
                                                                    toast.error('请填写纠纷原因');
                                                                    return;
                                                                }
                                                                disputeMutation.mutate({
                                                                    orderId: order.id,
                                                                    reason: reason.trim()
                                                                });
                                                            }}
                                                            className="border border-orange-200 text-orange-600 px-4 py-2 rounded-lg text-sm hover:bg-orange-50 cursor-pointer"
                                                        >
                                                            申请纠纷
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-20 text-center text-gray-400">
                                    <Inbox className="w-12 h-12 mx-auto mb-4" />
                                    <p>暂无订单记录</p>
                                </div>
                            )}
                        </div>
                    </>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <Link
                        href="/settings"
                        className="bg-white rounded-xl border border-gray-100 p-5 flex items-center justify-between hover:border-[#CA8A04] transition cursor-pointer"
                    >
                        <div>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <Settings className="w-4 h-4 text-[#CA8A04]" /> 安全设置
                            </div>
                            <div className="text-lg font-bold text-gray-900 mt-2">修改密码 / 绑定手机</div>
                            <div className="text-xs text-gray-500 mt-1">保障账号安全与找回能力</div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-300" />
                    </Link>
                    <Link
                        href="/about"
                        className="bg-white rounded-xl border border-gray-100 p-5 flex items-center justify-between hover:border-[#CA8A04] transition cursor-pointer"
                    >
                        <div>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <Info className="w-4 h-4 text-[#CA8A04]" /> 关于我们
                            </div>
                            <div className="text-lg font-bold text-gray-900 mt-2">平台规则与隐私政策</div>
                            <div className="text-xs text-gray-500 mt-1">了解服务规范与合规说明</div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-300" />
                    </Link>
                </div>
            </div>

            {/* Credentials Modal */}
            {selectedOrder !== null && (
                <CredentialsModal
                    isOpen={true}
                    onClose={() => setSelectedOrder(null)}
                    orderId={selectedOrder}
                />
            )}
        </div>
    );
}
