'use client';

import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

export default function PaymentSuccessPage() {
    const searchParams = useSearchParams();
    const orderNo = searchParams.get('out_trade_no');
    const amount = searchParams.get('total_amount');

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 max-w-md w-full text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">支付成功</h1>
                <p className="text-gray-500 mb-8">
                    您的订单已支付完成，请前往个人中心查看账号密码。
                </p>

                {orderNo && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-8 text-sm">
                        <div className="flex justify-between mb-2">
                            <span className="text-gray-500">订单号</span>
                            <span className="font-mono text-gray-900">{orderNo}</span>
                        </div>
                        {amount && (
                            <div className="flex justify-between">
                                <span className="text-gray-500">支付金额</span>
                                <span className="font-bold text-[#CA8A04]">¥{amount}</span>
                            </div>
                        )}
                    </div>
                )}

                <div className="space-y-3">
                    <Link
                        href="/profile"
                        className="block w-full bg-[#CA8A04] text-white font-bold py-3 rounded-lg hover:bg-yellow-600 transition"
                    >
                        查看我的订单
                    </Link>
                    <Link
                        href="/"
                        className="block w-full bg-white border border-gray-200 text-gray-600 font-bold py-3 rounded-lg hover:bg-gray-50 transition"
                    >
                        返回首页
                    </Link>
                </div>
            </div>
        </div>
    );
}
