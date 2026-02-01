'use client';

import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronRight, Headset, MessageCircle, ShieldAlert, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { getRenterMessages, getSystemNotices, markMessageRead, replyMessage, type RenterMessage, type SystemNotice } from '@/lib/pending-api';

export default function MessagesPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const serviceRef = useRef<HTMLDivElement | null>(null);
    const [focusService, setFocusService] = useState(false);
    const queryClient = useQueryClient();
    const { data: systemNotices = [], isLoading: systemLoading, isError: systemError } = useQuery<SystemNotice[]>({
        queryKey: ['system-notices'],
        queryFn: getSystemNotices
    });

    const { data: renterMessages = [], isLoading: renterLoading, isError: renterError } = useQuery<RenterMessage[]>({
        queryKey: ['renter-messages'],
        queryFn: getRenterMessages
    });

    const unreadSystemCount = systemNotices.length;
    const unreadRenterCount = renterMessages.filter((message) => message.unread).length;

    const markReadMutation = useMutation({
        mutationFn: markMessageRead,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['renter-messages'] })
    });

    const replyMutation = useMutation({
        mutationFn: replyMessage,
        onSuccess: () => {
            toast.success('已回复');
            queryClient.invalidateQueries({ queryKey: ['renter-messages'] });
        },
        onError: () => toast.error('回复失败，请稍后重试')
    });

    const handleMarkRead = (message: RenterMessage) => {
        if (!message.unread) return;
        markReadMutation.mutate(message.id);
    };

    const handleReply = (message: RenterMessage) => {
        const content = window.prompt(`回复 ${message.name}:`);
        if (!content || !content.trim()) return;
        replyMutation.mutate({ messageId: message.id, content: content.trim() });
    };

    const handleNoticeAction = (notice: SystemNotice) => {
        const action = notice.action || '';
        if (action.startsWith('/')) {
            router.push(action);
            return;
        }
        if (action.includes('充值')) {
            router.push('/profile');
            return;
        }
        if (action.includes('订单')) {
            router.push('/profile');
            return;
        }
        if (action.includes('规则') || action.includes('安全')) {
            router.push('/help');
            return;
        }
        toast('已收到通知');
    };

    useEffect(() => {
        if (searchParams.get('tab') === 'service') {
            setFocusService(true);
            setTimeout(() => {
                serviceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    }, [searchParams]);

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-20">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
                    <div>
                        <div className="text-sm font-bold text-[#CA8A04] tracking-wider">消息中心</div>
                        <h1 className="font-['Russo_One'] text-3xl md:text-4xl text-gray-900 mt-2">通知与客服</h1>
                        <p className="text-gray-500 text-sm mt-3 font-chakra">
                            订单通知、租客咨询与在线客服集中管理。
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <div className="bg-white border border-gray-100 rounded-xl px-4 py-3">
                            <div className="text-xs text-gray-500">未读通知</div>
                            <div className="text-xl font-bold text-gray-900">{unreadSystemCount}</div>
                        </div>
                        <div className="bg-white border border-gray-100 rounded-xl px-4 py-3">
                            <div className="text-xs text-gray-500">待回复咨询</div>
                            <div className="text-xl font-bold text-gray-900">{unreadRenterCount}</div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
                    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2 text-gray-900 font-bold">
                                <Bell className="w-5 h-5 text-[#CA8A04]" />
                                系统通知
                            </div>
                            <Link href="/profile" className="text-xs font-bold text-gray-500 hover:text-[#CA8A04] flex items-center gap-1 cursor-pointer">
                                全部通知 <ChevronRight className="w-4 h-4" />
                            </Link>
                        </div>

                        {systemLoading ? (
                            <div className="space-y-4">
                                {[1, 2, 3].map((item) => (
                                    <div key={item} className="h-16 bg-gray-50 rounded-lg animate-pulse" />
                                ))}
                            </div>
                        ) : systemError ? (
                            <div className="text-sm text-gray-400">通知加载失败，请稍后重试。</div>
                        ) : systemNotices.length === 0 ? (
                            <div className="text-sm text-gray-400">暂无系统通知</div>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                {systemNotices.map((notice) => (
                                    <div key={notice.id} className="py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                        <div className="flex items-start gap-3">
                                            <div className="h-10 w-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center">
                                                {notice.level === 'warning' ? (
                                                    <ShieldAlert className="w-5 h-5 text-orange-500" />
                                                ) : notice.level === 'success' ? (
                                                    <ShieldCheck className="w-5 h-5 text-green-600" />
                                                ) : (
                                                    <Bell className="w-5 h-5 text-[#CA8A04]" />
                                                )}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-gray-900">{notice.title}</span>
                                                    {notice.level === 'warning' && (
                                                        <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
                                                            违规提醒
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-sm text-gray-500 mt-1">{notice.content}</div>
                                                <div className="text-xs text-gray-400 mt-2">{notice.time}</div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleNoticeAction(notice)}
                                            className="text-sm font-bold text-[#CA8A04] hover:text-yellow-600 transition cursor-pointer"
                                        >
                                            {notice.action}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    <aside
                        ref={serviceRef}
                        className={`bg-[#1C1917] text-white rounded-2xl shadow-lg border border-gray-800 p-6 flex flex-col justify-between ${focusService ? 'ring-2 ring-[#CA8A04]' : ''}`}
                    >
                        <div>
                            <div className="flex items-center gap-2 text-[#CA8A04] text-sm font-bold tracking-wider">
                                <Headset className="w-4 h-4" />
                                在线客服
                            </div>
                            <h3 className="font-['Russo_One'] text-2xl mt-3">7×24 小时人工响应</h3>
                            <p className="text-gray-400 text-sm mt-3 font-chakra">
                                账号纠纷、支付疑问或安全问题，随时联系专属客服。
                            </p>
                        </div>

                        <div className="mt-8 space-y-3">
                            <Link
                                href="/messages?tab=service"
                                className="w-full bg-[#CA8A04] text-white font-bold py-3 rounded-lg text-sm flex items-center justify-center gap-2 hover:bg-yellow-600 transition cursor-pointer"
                            >
                                立即联系 <ChevronRight className="w-4 h-4" />
                            </Link>
                            <div className="text-xs text-gray-400">
                                客服热线：400-800-1234
                            </div>
                        </div>
                    </aside>
                </div>

                <section className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2 text-gray-900 font-bold">
                            <MessageCircle className="w-5 h-5 text-[#CA8A04]" />
                            租客留言
                        </div>
                        <button className="text-xs font-bold text-gray-500 hover:text-[#CA8A04] flex items-center gap-1 cursor-pointer">
                            管理会话 <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>

                    {renterLoading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map((item) => (
                                <div key={item} className="h-16 bg-gray-50 rounded-lg animate-pulse" />
                            ))}
                        </div>
                    ) : renterError ? (
                        <div className="text-sm text-gray-400">留言加载失败，请稍后重试。</div>
                    ) : renterMessages.length === 0 ? (
                        <div className="text-sm text-gray-400">暂无租客留言</div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {renterMessages.map((message) => (
                                <div
                                    key={message.id}
                                    onClick={() => handleMarkRead(message)}
                                    className="py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 cursor-pointer"
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-gray-900">{message.name}</span>
                                            {message.unread && (
                                                <span className="text-[10px] font-bold text-white bg-[#CA8A04] px-2 py-0.5 rounded-full">
                                                    未读
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-sm text-gray-500 mt-1">{message.content}</div>
                                        <div className="text-xs text-gray-400 mt-2">{message.time}</div>
                                    </div>
                                    <button
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            handleReply(message);
                                        }}
                                        className="text-sm font-bold text-[#CA8A04] hover:text-yellow-600 transition cursor-pointer"
                                    >
                                        回复咨询
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
