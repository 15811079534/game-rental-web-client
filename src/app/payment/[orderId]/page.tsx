'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Clock, CreditCard, QrCode, ShieldAlert, Wallet } from 'lucide-react';
import { ApiResponse, Order } from '@/types';
import { useAuthStore } from '@/store/auth';
import { cancelOrder, getOrderDetail } from '@/lib/pending-api';

const fetchOrder = async (id: string): Promise<Order> => getOrderDetail(Number(id));

const payOrder = async (id: string, method: string): Promise<string> => {
    if (method === 'balance') {
        const res = await api.post<ApiResponse<string>>(`/orders/${id}/pay`, null, {
            params: { method }
        });
        return res.data;
    } else if (method === 'alipay') {
        // Determine platform (PC or WAP)
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const endpoint = isMobile ? '/payment/wap' : '/payment/pc';

        const res = await api.post<ApiResponse<string>>(endpoint, {
            orderId: Number(id),
            platform: isMobile ? 'WAP' : 'PC'
        });
        return res.data; // This is the HTML form
    } else {
        throw new Error('不支持的支付方式');
    }
};

export default function PaymentPage() {
    const { orderId } = useParams();
    const router = useRouter();
    const { user } = useAuthStore();
    const [paymentMethod, setPaymentMethod] = useState<'wechat' | 'alipay' | 'balance'>('alipay');
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
    const [isScanning, setIsScanning] = useState(false);
    const [autoCancelled, setAutoCancelled] = useState(false);
    const [alipayForm, setAlipayForm] = useState<string>('');

    const fetchBalance = async (): Promise<number> => {
        const res = await api.get<ApiResponse<number>>('/wallet/balance');
        return res.data ?? 0;
    };

    const { data: balance } = useQuery<number>({
        queryKey: ['wallet-balance', user?.id],
        queryFn: fetchBalance,
        enabled: !!user
    });

    const balanceAmount = balance ?? 0;

    // Countdown timer
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const { data: order, isLoading } = useQuery({
        queryKey: ['order', orderId],
        queryFn: () => fetchOrder(orderId as string),
        enabled: !!orderId
    });

    const mutation = useMutation({
        mutationFn: (method: 'wechat' | 'alipay' | 'balance') => payOrder(orderId as string, method),
        onSuccess: (data, variables) => {
            if (variables === 'balance') {
                setIsScanning(true);
                setTimeout(() => {
                    toast.success('支付成功！即将进入订单详情...');
                    router.push('/profile');
                }, 1500);
            } else if (variables === 'alipay') {
                // Render and submit the form
                setAlipayForm(data);
                // The useEffect below will handle the submission
            }
        },
        onError: (err) => toast.error(err instanceof Error ? err.message : '支付失败')
    });

    // Auto-submit Alipay form
    useEffect(() => {
        if (alipayForm) {
            const div = document.createElement('div');
            div.innerHTML = alipayForm;
            document.body.appendChild(div);
            const form = div.querySelector('form');
            if (form) {
                form.submit();
            }
        }
    }, [alipayForm]);

    // Format time mm:ss
    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const isPayable = order?.status === 'PENDING';
    const depositAmount = order?.depositAmount ?? 0;
    const rentAmount = order?.rentAmount ?? Math.max((order?.totalAmount ?? 0) - depositAmount, 0);
    const totalAmount = order?.totalAmount ?? rentAmount + depositAmount;
    const durationLabel = order?.durationHours ? `${order.durationHours} 小时` : '—';
    const balanceEnough = balanceAmount >= totalAmount;

    useEffect(() => {
        if (!order) return;
        if (timeLeft === 0 && isPayable && !autoCancelled) {
            cancelOrder(order.id)
                .then(() => {
                    setAutoCancelled(true);
                    toast.error('订单已超时取消');
                    router.push('/profile');
                })
                .catch(() => {
                    setAutoCancelled(true);
                });
        }
    }, [timeLeft, isPayable, autoCancelled, order, router]);

    if (isLoading) return <div className="p-20 text-center animate-pulse">正在加载收银台...</div>;
    if (!order) return <div className="p-20 text-center text-red-500">订单不存在或已失效</div>;

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="container mx-auto px-4 max-w-4xl">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* Left: Order Summary */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 h-fit">
                        <h2 className="font-bold text-xl mb-6">订单详情</h2>

                        <div className="flex items-center gap-4 mb-6 bg-gray-50 p-4 rounded-lg">
                            <div className="w-16 h-16 bg-gray-200 rounded overflow-hidden">
                                {/* Placeholder for game icon */}
                                <div className="w-full h-full bg-[#1C1917] flex items-center justify-center text-[#CA8A04] font-bold text-xs">
                                    GAME
                                </div>
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 line-clamp-1">{order.accountTitle}</h3>
                                <p className="text-sm text-gray-500">订单号: {order.orderNo}</p>
                            </div>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-4 mb-6">
                            <div className="text-sm font-bold text-gray-900 mb-2">租期</div>
                            <div className="text-sm text-gray-600">{durationLabel}</div>
                            <div className="text-xs text-gray-500 mt-2">
                                租期由下单时确定，如需调整可在订单中申请续租。
                            </div>
                        </div>

                        <div className="space-y-4 text-sm border-t border-gray-100 pt-6">
                            <div className="flex justify-between">
                                <span className="text-gray-500">租金合计</span>
                                <span>¥{rentAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">押金 (可退)</span>
                                <span>¥{depositAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between font-bold text-lg pt-4 border-t border-gray-100 mt-4">
                                <span>应付金额</span>
                                <span className="text-[#CA8A04]">¥{totalAmount.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Right: Payment Method */}
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden relative">
                        {isScanning && (
                            <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center backdrop-blur-sm">
                                <div className="w-16 h-16 border-4 border-[#CA8A04] border-t-transparent rounded-full animate-spin mb-4"></div>
                                <p className="font-bold text-gray-800">正在确认支付结果...</p>
                            </div>
                        )}

                        <div className="bg-[#1C1917] p-6 text-white flex justify-between items-center">
                            <span className="font-bold">收银台</span>
                            <div className="text-sm bg-white/10 px-3 py-1 rounded-full flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                <span>支付剩余时间 {formatTime(timeLeft)}</span>
                            </div>
                        </div>

                        <div className="p-8">
                            <h3 className="font-bold text-gray-900 mb-4">选择支付方式</h3>
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <button
                                    onClick={() => setPaymentMethod('wechat')}
                                    className={`border p-4 rounded-xl flex flex-col items-center gap-2 transition cursor-pointer ${paymentMethod === 'wechat' ? 'border-green-500 bg-green-50 ring-1 ring-green-500' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    <QrCode className="w-8 h-8 text-green-600" />
                                    <span className="font-bold text-sm">微信支付</span>
                                </button>
                                <button
                                    onClick={() => setPaymentMethod('alipay')}
                                    className={`border p-4 rounded-xl flex flex-col items-center gap-2 transition cursor-pointer ${paymentMethod === 'alipay' ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    <CreditCard className="w-8 h-8 text-blue-500" />
                                    <span className="font-bold text-sm">支付宝</span>
                                </button>
                                <button
                                    onClick={() => setPaymentMethod('balance')}
                                    className={`border p-4 rounded-xl flex flex-col items-center gap-2 transition cursor-pointer ${paymentMethod === 'balance' ? 'border-[#CA8A04] bg-[#CA8A04]/10 ring-1 ring-[#CA8A04]' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    <Wallet className="w-8 h-8 text-[#CA8A04]" />
                                    <span className="font-bold text-sm">余额支付</span>
                                    <span className="text-[10px] text-gray-500">可用 ¥{balanceAmount.toFixed(2)}</span>
                                </button>
                            </div>

                            {paymentMethod !== 'balance' && (
                                <div className="flex flex-col items-center mb-6">
                                    <div className="w-48 h-48 bg-gray-900 p-2 rounded-lg mb-4 shadow-inner flex items-center justify-center text-white relative">
                                        <div className="absolute inset-2 border-2 border-white/20 rounded md:border-dashed"></div>
                                        <div className="text-center">
                                            <QrCode className={`w-16 h-16 mb-2 ${paymentMethod === 'wechat' ? 'text-green-500' : 'text-blue-500'}`} />
                                            <p className="text-xs text-gray-400">扫码支付 ¥{totalAmount.toFixed(2)}</p>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-500">
                                        请使用手机{paymentMethod === 'wechat' ? '微信' : '支付宝'}扫一扫
                                    </p>
                                </div>
                            )}

                            {paymentMethod === 'balance' && !balanceEnough && (
                                <div className="mb-6 flex items-center gap-2 text-sm text-red-500 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
                                    <ShieldAlert className="w-4 h-4" />
                                    余额不足，请切换其他支付方式或充值。
                                </div>
                            )}

                            <div className="mb-6 bg-yellow-50 border border-yellow-100 rounded-lg px-4 py-3 text-xs text-yellow-700 flex items-start gap-2">
                                <ShieldAlert className="w-4 h-4 mt-0.5" />
                                禁止外挂或第三方工具，违规将导致账号封禁与押金扣除。
                            </div>

                            <button
                                onClick={() => mutation.mutate(paymentMethod)}
                                disabled={!isPayable || mutation.isPending || timeLeft === 0 || (paymentMethod === 'balance' && !balanceEnough)}
                                className="w-full bg-[#CA8A04] text-white font-bold py-4 rounded-lg hover:bg-yellow-600 transition shadow-lg transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            >
                                {!isPayable ? '订单不可支付' : (timeLeft === 0 ? '订单已超时' : (paymentMethod === 'balance' ? '确认余额支付' : '确认支付'))}
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
