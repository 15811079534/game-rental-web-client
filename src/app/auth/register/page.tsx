'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import api from '@/lib/api';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { ApiResponse } from '@/types';

// Schema
const registerSchema = z.object({
    username: z.string().min(3, '用户名至少3个字符'),
    nickname: z.string().min(2, '昵称至少2个字符'),
    password: z.string().min(6, '密码至少6个字符'),
    confirmPassword: z.string().min(6, '确认密码至少6个字符'),
    role: z.enum(['USER', 'ADMIN'])
}).refine((data) => data.password === data.confirmPassword, {
    message: "两次输入的密码不一致",
    path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const router = useRouter();
    const [serverError, setServerError] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<RegisterForm>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            role: 'USER'
        }
    });

    const onSubmit = async (data: RegisterForm) => {
        setServerError('');
        try {
            // Remove confirmPassword before sending to API
            const { confirmPassword, ...payload } = data;
            void confirmPassword;

            const res = await api.post<ApiResponse<{ id: number }>>('/auth/register', payload);

            if (res.code === 200) {
                // Redirect to login with success message
                router.push('/auth/login?registered=true');
            } else {
                setServerError(res.message || '注册失败');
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
                        <p className="text-gray-500 text-sm mt-2">加入我们，开始畅玩</p>
                    </div>

                    {serverError && (
                        <div className="bg-red-50 text-red-500 text-sm p-3 rounded mb-4 border border-red-100 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            {serverError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                            <label className="block text-sm font-bold text-gray-700 mb-1">昵称</label>
                            <input
                                {...register('nickname')}
                                type="text"
                                className={`w-full bg-gray-50 border rounded-lg px-4 py-3 focus:outline-none transition ${errors.nickname ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-[#CA8A04]'}`}
                                placeholder="你在游戏里的名号"
                            />
                            {errors.nickname && <p className="text-red-500 text-xs mt-1">{errors.nickname.message}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">密码</label>
                                <input
                                    {...register('password')}
                                    type="password"
                                    className={`w-full bg-gray-50 border rounded-lg px-4 py-3 focus:outline-none transition ${errors.password ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-[#CA8A04]'}`}
                                    placeholder="••••••••"
                                />
                                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">确认密码</label>
                                <input
                                    {...register('confirmPassword')}
                                    type="password"
                                    className={`w-full bg-gray-50 border rounded-lg px-4 py-3 focus:outline-none transition ${errors.confirmPassword ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-[#CA8A04]'}`}
                                    placeholder="••••••••"
                                />
                                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">角色</label>
                            <div className="flex gap-4 p-1">
                                <label className="flex items-center cursor-pointer">
                                    <input {...register('role')} type="radio" value="USER" className="accent-[#CA8A04]" />
                                    <span className="ml-2 text-sm">租号玩家</span>
                                </label>
                                <label className="flex items-center cursor-pointer">
                                    <input {...register('role')} type="radio" value="ADMIN" className="accent-[#CA8A04]" />
                                    <span className="ml-2 text-sm">管理员（演示）</span>
                                </label>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-[#1C1917] text-white font-bold py-3.5 rounded-lg hover:bg-black transition transform active:scale-95 disabled:opacity-50 mt-2"
                        >
                            {isSubmitting ? '注册中...' : '立即注册'}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <div className="text-center text-sm text-gray-500">
                            已有账号？{' '}
                            <Link href="/auth/login" className="text-[#CA8A04] font-bold hover:underline">
                                去登录
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
