'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { ApiResponse, LoginResponse } from '@/types';

// Validation Schema
const loginSchema = z.object({
    username: z.string().min(3, '用户名至少3个字符'),
    password: z.string().min(5, '密码至少5个字符')
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
    const router = useRouter();
    const login = useAuthStore((state) => state.login);
    const [serverError, setServerError] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema)
    });

    const onSubmit = async (data: LoginForm) => {
        setServerError('');
        try {
            const res = await api.post<ApiResponse<LoginResponse>>('/auth/login', data);

            if (res.code === 200 && res.data) {
                const { token, userId, nickname, role } = res.data;
                login({ id: userId, nickname, role }, token);
                router.push('/');
            } else {
                setServerError(res.message || '登录失败');
            }
        } catch (error) {
            const fallbackMessage = '网络连接错误';
            const responseMessage = axios.isAxiosError(error)
                ? (error.response?.data as { message?: string } | undefined)?.message
                : undefined;
            setServerError(responseMessage || fallbackMessage);
        }
    };

    return (
        <div className="min-h-screen bg-[#1C1917] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
                <div className="bg-[#CA8A04] h-2 w-full"></div>
                <div className="p-8">
                    <div className="text-center mb-8">
                        <Link href="/">
                            <h1 className="font-['Russo_One'] text-3xl font-bold text-gray-900 tracking-wider hover:text-[#CA8A04] transition">
                                租号平台
                            </h1>
                        </Link>
                        <p className="text-gray-500 text-sm mt-2">欢迎回来，玩家</p>
                    </div>

                    {serverError && (
                        <div className="bg-red-50 text-red-500 text-sm p-3 rounded mb-4 border border-red-100 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            {serverError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">账号 / 手机号</label>
                            <input
                                {...register('username')}
                                type="text"
                                className={`w-full bg-gray-50 border rounded-lg px-4 py-3 focus:outline-none transition ${errors.username ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-[#CA8A04]'}`}
                                placeholder="请输入账号"
                            />
                            {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>}
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label className="text-sm font-bold text-gray-700">密码</label>
                                <a href="#" className="text-xs text-gray-400 hover:text-[#CA8A04]">忘记密码?</a>
                            </div>
                            <input
                                {...register('password')}
                                type="password"
                                className={`w-full bg-gray-50 border rounded-lg px-4 py-3 focus:outline-none transition ${errors.password ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-[#CA8A04]'}`}
                                placeholder="••••••••"
                            />
                            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-[#1C1917] text-white font-bold py-3.5 rounded-lg hover:bg-black transition transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    登录中...
                                </span>
                            ) : '登 录'}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <div className="text-center text-sm text-gray-500">
                            还没有账号？{' '}
                            <Link href="/auth/register" className="text-[#CA8A04] font-bold hover:underline">
                                立即注册
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
