'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { ApiResponse } from '@/types';

export default function VerifyPage() {
    const router = useRouter();
    const user = useAuthStore((state) => state.user);

    const [formData, setFormData] = useState({ realName: '', idCard: '' });
    const [faceVerified, setFaceVerified] = useState(false);
    const [isFaceVerifying, setIsFaceVerifying] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!user) {
            setError('请先登录');
            setLoading(false);
            return;
        }

        try {
            const res = await api.post<ApiResponse<null>>('/auth/verify', {
                ...formData
            });

            if (res.code === 200) {
                router.push('/?verified=true');
            } else {
                setError(res.message || '认证失败');
            }
        } catch (error) {
            const fallbackMessage = '网络错误，请重试';
            const responseMessage = axios.isAxiosError(error)
                ? (error.response?.data as { message?: string } | undefined)?.message
                : undefined;
            setError(responseMessage || fallbackMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#1C1917] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
                <div className="bg-[#CA8A04] h-2 w-full"></div>
                <div className="p-8">
                    <div className="text-center mb-8">
                        <h1 className="font-['Russo_One'] text-2xl font-bold text-gray-900">实名认证</h1>
                        <p className="text-gray-500 text-sm mt-2">租号与出租账号前需完成实名认证</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-500 text-sm p-3 rounded mb-4 border border-red-100">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">真实姓名</label>
                            <input
                                type="text"
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:border-[#CA8A04] transition"
                                placeholder="请输入真实姓名"
                                value={formData.realName}
                                onChange={(e) => setFormData({ ...formData, realName: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">身份证号</label>
                            <input
                                type="text"
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:border-[#CA8A04] transition"
                                placeholder="请输入18位身份证号"
                                value={formData.idCard}
                                onChange={(e) => setFormData({ ...formData, idCard: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">人脸识别</label>
                            <div className="bg-gray-50 border border-dashed border-gray-200 rounded-lg p-4 text-sm text-gray-500">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <div className="font-bold text-gray-800 mb-1">
                                            {faceVerified ? '已通过' : '待完成'}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            请完成活体检测，确保账号与身份一致。
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsFaceVerifying(true);
                                            setTimeout(() => {
                                                setFaceVerified(true);
                                                setIsFaceVerifying(false);
                                            }, 1200);
                                        }}
                                        disabled={isFaceVerifying || faceVerified}
                                        className="px-4 py-2 rounded-lg text-sm font-bold bg-[#1C1917] text-white hover:bg-black transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {faceVerified ? '已完成' : (isFaceVerifying ? '识别中...' : '开始识别')}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="bg-blue-50 p-3 rounded text-xs text-blue-700 leading-relaxed">
                            提示：这是演示环境，未接入真实实名认证接口。可输入任意格式。
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !faceVerified}
                            className="w-full bg-[#1C1917] text-white font-bold py-3.5 rounded-lg hover:bg-black transition transform active:scale-95 disabled:opacity-50"
                        >
                            {loading ? '认证中...' : (faceVerified ? '提交认证' : '请先完成人脸识别')}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
