'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useState } from 'react';
import { ApiResponse } from '@/types';
import { getDisputeQueue, type DisputeItem } from '@/lib/pending-api';

const resolveDispute = async ({ id, resolution, refund }: { id: number, resolution: string, refund: boolean }) => {
    const res = await api.post<ApiResponse<null>>(`/admin/disputes/${id}/resolve`, null, {
        params: { resolution, refund }
    });
    return res.data;
};

export default function DisputesPage() {
    const queryClient = useQueryClient();
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [resolution, setResolution] = useState('');

    const { data: disputes = [], isLoading, isError } = useQuery<DisputeItem[]>({
        queryKey: ['disputes'],
        queryFn: getDisputeQueue
    });
    const showEmpty = !isLoading && !isError && disputes.length === 0;

    const mutation = useMutation({
        mutationFn: resolveDispute,
        onSuccess: () => {
            alert('纠纷已处理');
            setSelectedId(null);
            setResolution('');
            queryClient.invalidateQueries({ queryKey: ['disputes'] });
        },
        onError: () => alert('操作失败')
    });

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
                <h2 className="text-2xl font-bold mb-6">待处理纠纷</h2>

                <div className="space-y-4">
                    {isLoading ? (
                        <div className="text-gray-500">加载中...</div>
                    ) : isError ? (
                        <div className="text-red-500">加载失败，请稍后重试。</div>
                    ) : (
                        <>
                            {disputes.map((d) => (
                                <div
                                    key={d.id}
                                    onClick={() => setSelectedId(d.id)}
                                    className={`bg-white p-6 rounded-xl shadow-sm border cursor-pointer transition ${selectedId === d.id ? 'border-[#CA8A04] ring-1 ring-[#CA8A04]' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    <div className="flex justify-between mb-2">
                                        <span className="font-mono text-gray-500 text-xs">#{d.orderNo}</span>
                                        <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded font-bold">待处理</span>
                                    </div>
                                    <h3 className="font-bold text-gray-900 mb-1">租客: {d.renter}</h3>
                                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                                        &quot;{d.reason}&quot;
                                    </p>
                                    <div className="mt-3 text-xs text-gray-400 text-right">
                                        争议金额: ¥{d.amount}
                                    </div>
                                </div>
                            ))}
                            {showEmpty && <div className="text-gray-500">暂无待处理纠纷</div>}
                        </>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 h-fit sticky top-6">
                <h3 className="font-bold text-lg mb-4">仲裁处理</h3>

                {selectedId ? (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">处理说明</label>
                            <textarea
                                className="w-full border border-gray-300 rounded p-3 h-32 text-sm"
                                placeholder="请填写处理理由..."
                                value={resolution}
                                onChange={(e) => setResolution(e.target.value)}
                            ></textarea>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => mutation.mutate({ id: selectedId, resolution, refund: true })}
                                disabled={!resolution}
                                className="bg-red-500 text-white font-bold py-3 rounded hover:bg-red-600 disabled:opacity-50 cursor-pointer"
                            >
                                退款给租客
                            </button>
                            <button
                                onClick={() => mutation.mutate({ id: selectedId, resolution, refund: false })}
                                disabled={!resolution}
                                className="bg-gray-800 text-white font-bold py-3 rounded hover:bg-black disabled:opacity-50 cursor-pointer"
                            >
                                驳回（付款给号主）
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="text-gray-400 text-center py-10 text-sm">
                        请选择一个纠纷进行处理
                    </div>
                )}
            </div>
        </div>
    );
}
