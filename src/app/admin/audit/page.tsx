'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { ApiResponse } from '@/types';
import { getAuditQueue, type AuditAccount } from '@/lib/pending-api';

const auditAccount = async ({ id, pass }: { id: number, pass: boolean }) => {
    const res = await api.post<ApiResponse<null>>(`/admin/audit/accounts/${id}`, null, {
        params: { pass, reason: pass ? '' : '违反平台规则' }
    });
    return res.data;
};

export default function AuditPage() {
    const queryClient = useQueryClient();

    const { data: accounts = [], isLoading, isError } = useQuery<AuditAccount[]>({
        queryKey: ['audit-accounts'],
        queryFn: getAuditQueue
    });

    const mutation = useMutation({
        mutationFn: auditAccount,
        onSuccess: () => {
            alert('审核操作成功');
            queryClient.invalidateQueries({ queryKey: ['audit-accounts'] });
        },
        onError: () => alert('操作失败')
    });

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">账号审核队列</h2>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {isLoading ? (
                    <div className="p-10 text-center text-gray-400">加载中...</div>
                ) : isError ? (
                    <div className="p-10 text-center text-red-500">加载失败，请稍后重试。</div>
                ) : accounts.length === 0 ? (
                    <div className="p-10 text-center text-gray-400">暂无待审核账号</div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-500 uppercase">
                            <tr>
                                <th className="px-6 py-4 font-bold">ID</th>
                                <th className="px-6 py-4 font-bold">标题 / 游戏</th>
                                <th className="px-6 py-4 font-bold">价格</th>
                                <th className="px-6 py-4 font-bold">状态</th>
                                <th className="px-6 py-4 font-bold text-right">操作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {accounts.map((acc) => (
                                <tr key={acc.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-mono text-gray-500">#{acc.id}</td>
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-gray-900">{acc.title}</div>
                                        <div className="text-xs text-gray-500">{acc.gameName}</div>
                                    </td>
                                    <td className="px-6 py-4 font-bold">¥{acc.hourlyPrice}</td>
                                    <td className="px-6 py-4">
                                        <span className="bg-yellow-100 text-yellow-600 px-2 py-1 rounded text-xs font-bold">审核中</span>
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <button
                                            onClick={() => mutation.mutate({ id: acc.id, pass: true })}
                                            className="text-green-600 hover:text-green-800 font-bold text-xs border border-green-200 px-3 py-1 rounded bg-green-50 cursor-pointer"
                                        >
                                            通过
                                        </button>
                                        <button
                                            onClick={() => mutation.mutate({ id: acc.id, pass: false })}
                                            className="text-red-600 hover:text-red-800 font-bold text-xs border border-red-200 px-3 py-1 rounded bg-red-50 cursor-pointer"
                                        >
                                            驳回
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
