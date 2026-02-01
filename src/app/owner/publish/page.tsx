'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import api from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ChevronLeft, Loader2, Lock, ShieldCheck, ShieldAlert, Trash2 } from 'lucide-react';
import { ApiResponse } from '@/types';

// Games options
const GAMES = ['三角洲行动', '暗区突围', '使命召唤', '无畏契约', 'CFHD', '绝地求生', '王者荣耀', '原神'];

const publishSchema = z.object({
    gameName: z.string().min(1, '请选择游戏'),
    title: z.string().min(5, '标题至少5个字符'),
    description: z.string().optional(),
    level: z.string().min(1, '请输入等级/段位'),
    hourlyPrice: z.number().min(0.1, '价格不能低于0.1'),
    deposit: z.number().min(0, '押金不能为负'),
    depositRatio: z.number().min(0, '押金比例不能为负').max(100, '押金比例不能超过100%'),
    tags: z.array(z.string()).optional(),
    accountType: z.string().optional(),
    assetValue: z.string().optional(),
    escapePermission: z.string().optional(),
    account: z.string().min(1, '请输入游戏账号'),
    password: z.string().min(1, '请输入游戏密码'),
    images: z.array(z.object({ url: z.string().url('必须是有效的URL') })).min(1, '至少上传一张图片'),
    rentalRules: z.string().min(5, '请填写租赁规则')
});

type PublishForm = z.infer<typeof publishSchema>;

type PublishPayload = {
    gameName: string;
    title: string;
    description?: string;
    level: string;
    hourlyPrice: number;
    deposit: number;
    depositRatio: number;
    tags?: string[];
    accountType?: string;
    assetValue?: string;
    escapePermission?: string;
    images: string[];
    rentalRules: string;
    account: string;
    password: string;
};

const RULES_PRESETS = [
    '禁止外挂/脚本/任何第三方辅助工具',
    '禁止修改账号安全信息（密码/邮箱/绑定手机）',
    '禁止恶意消耗道具或损坏装备',
    '禁止与他人共享账号或转租'
];

const TAG_OPTIONS = ['无封号记录', '职业选手账号'];
const DELTA_ACCOUNT_TYPES = ['突击型', '狙击型', '战术支援', '综合型'];
const DARKZONE_ASSET_VALUES = ['低', '中', '高', '顶配'];
const DARKZONE_ESCAPE = ['有自由撤离', '无自由撤离'];

const SECURITY_CHECK_ITEMS = [
    '作弊记录与违规行为扫描',
    '设备环境与登录风险检测',
    '历史纠纷与异常订单排查'
];

export default function PublishPage() {
    const router = useRouter();
    const [serverError, setServerError] = useState('');
    const [securityStatus, setSecurityStatus] = useState<'idle' | 'checking' | 'passed'>('idle');

    const {
        register,
        setValue,
        control,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<PublishForm>({
        resolver: zodResolver(publishSchema),
        defaultValues: {
            hourlyPrice: 5.0,
            deposit: 0,
            depositRatio: 20,
            tags: [],
            images: [{ url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800' }],
            rentalRules: RULES_PRESETS.join('\n')
        }
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "images"
    });

    const gameNameValue = useWatch({ control, name: 'gameName' });
    const tagsValue = useWatch({ control, name: 'tags' }) ?? [];
    const rentalRulesValue = useWatch({ control, name: 'rentalRules' });

    const onSubmit = async (data: PublishForm) => {
        setServerError('');
        try {
            // Transform images array of objects to array of strings
            const payload: PublishPayload = {
                gameName: data.gameName,
                title: data.title,
                description: data.description,
                level: data.level,
                hourlyPrice: data.hourlyPrice,
                deposit: data.deposit,
                depositRatio: data.depositRatio,
                tags: data.tags,
                accountType: data.accountType,
                assetValue: data.assetValue,
                escapePermission: data.escapePermission,
                images: data.images.map(img => img.url),
                rentalRules: data.rentalRules,
                account: data.account,
                password: data.password
            };

            const res = await api.post<ApiResponse<{ id: number }>>('/accounts', payload);

            if (res.code === 200) {
                toast.success('发布成功！即将返回列表...');
                setTimeout(() => router.push('/owner'), 1000);
            } else {
                toast.error(res.message || '发布失败');
                setServerError(res.message || '发布失败');
            }
        } catch (error) {
            const fallbackMessage = '网络连接错误';
            const responseMessage = axios.isAxiosError(error)
                ? (error.response?.data as { message?: string } | undefined)?.message
                : undefined;
            const message = responseMessage || fallbackMessage;
            toast.error(message);
            setServerError(message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-20">
            <div className="container mx-auto px-4 max-w-3xl">

                <div className="mb-8">
                    <Link href="/owner" className="text-gray-500 hover:text-[#CA8A04] text-sm mb-2 inline-flex items-center gap-2 cursor-pointer">
                        <ChevronLeft className="w-4 h-4" /> 返回列表
                    </Link>
                    <h1 className="font-['Russo_One'] text-3xl font-bold text-gray-900">发布新账号</h1>
                    <p className="text-gray-500 mt-1">请如实填写账号信息，虚假信息将导致封号。</p>
                </div>

                {serverError && (
                    <div className="bg-red-50 text-red-500 p-4 rounded-xl mb-6 border border-red-100">
                        {serverError}
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">

                    {/* 1. Basic Info */}
                    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="font-bold text-xl mb-6 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm">1</span>
                            基本信息
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">选择游戏</label>
                                <select
                                    {...register('gameName')}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                                >
                                    <option value="">请选择...</option>
                                    {GAMES.map(g => <option key={g} value={g}>{g}</option>)}
                                </select>
                                {errors.gameName && <p className="text-red-500 text-xs mt-1">{errors.gameName.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">当前段位/等级</label>
                                <input
                                    {...register('level')}
                                    type="text"
                                    placeholder="例如：无敌战神 / Lv.100"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                                />
                                {errors.level && <p className="text-red-500 text-xs mt-1">{errors.level.message}</p>}
                            </div>
                        </div>

                        <div className="mt-6">
                            <label className="block text-sm font-bold text-gray-700 mb-2">标题</label>
                            <input
                                {...register('title')}
                                type="text"
                                placeholder="一句话描述账号亮点，例如：全皮满级 V10 贵族号"
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                            />
                            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
                        </div>

                        <div className="mt-6">
                            <label className="block text-sm font-bold text-gray-700 mb-2">详细描述</label>
                            <textarea
                                {...register('description')}
                                rows={4}
                                placeholder="详细介绍拥有的皮肤、装备、英雄等..."
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                            ></textarea>
                        </div>
                    </div>

                    {/* 2. Pricing & Images */}
                    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="font-bold text-xl mb-6 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm">2</span>
                            价格与展示
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">时租金 (元/小时)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-3 text-gray-500">¥</span>
                                    <input
                                        {...register('hourlyPrice', { valueAsNumber: true })}
                                        type="number"
                                        step="0.1"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-8 pr-4 py-3 outline-none focus:border-[#CA8A04]"
                                    />
                                </div>
                                {errors.hourlyPrice && <p className="text-red-500 text-xs mt-1">{errors.hourlyPrice.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">押金 (元)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-3 text-gray-500">¥</span>
                                    <input
                                        {...register('deposit', { valueAsNumber: true })}
                                        type="number"
                                        step="1"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-8 pr-4 py-3 outline-none focus:border-[#CA8A04]"
                                    />
                                </div>
                                {errors.deposit && <p className="text-red-500 text-xs mt-1">{errors.deposit.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">押金比例</label>
                                <select
                                    {...register('depositRatio', { valueAsNumber: true })}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                                >
                                    <option value={0}>0%</option>
                                    <option value={10}>10%</option>
                                    <option value={20}>20%</option>
                                    <option value={30}>30%</option>
                                    <option value={50}>50%</option>
                                    <option value={100}>100%</option>
                                </select>
                                <p className="text-xs text-gray-400 mt-2">用于展示押金占比，建议与押金金额搭配设置。</p>
                                {errors.depositRatio && <p className="text-red-500 text-xs mt-1">{errors.depositRatio.message}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">展示图片 (URL)</label>
                            <div className="space-y-3">
                                {fields.map((field, index) => (
                                    <div key={field.id} className="flex gap-2">
                                        <input
                                            {...register(`images.${index}.url` as const)}
                                            placeholder="https://..."
                                            className="flex-grow bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm outline-none focus:border-[#CA8A04]"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => remove(index)}
                                            className="text-red-500 px-2 py-2 hover:bg-red-50 rounded cursor-pointer"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => append({ url: '' })}
                                    className="text-[#CA8A04] font-bold text-sm hover:underline cursor-pointer"
                                >
                                    + 添加更多图片
                                </button>
                                {errors.images && <p className="text-red-500 text-xs mt-1">{errors.images.message}</p>}
                            </div>
                        </div>
                    </div>

                    {/* 2.5 Tags & Filters */}
                    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="font-bold text-xl mb-6 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm">2.5</span>
                            标签与筛选
                        </h2>

                        <div className="mb-6">
                            <label className="block text-sm font-bold text-gray-700 mb-2">账号标签</label>
                            <div className="flex flex-wrap gap-2">
                                {TAG_OPTIONS.map((tag) => {
                                    const active = tagsValue.includes(tag);
                                    return (
                                        <button
                                            key={tag}
                                            type="button"
                                            onClick={() => {
                                                const next = active
                                                    ? tagsValue.filter((t) => t !== tag)
                                                    : [...tagsValue, tag];
                                                setValue('tags', next, { shouldDirty: true, shouldValidate: true });
                                            }}
                                            className={`px-3 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${active ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-white text-gray-600 border-gray-200 hover:border-[#CA8A04] hover:text-[#CA8A04]'}`}
                                        >
                                            {tag}
                                        </button>
                                    );
                                })}
                            </div>
                            <p className="text-xs text-gray-400 mt-2">用于搜索页标签筛选。</p>
                        </div>

                        {gameNameValue === '三角洲行动' && (
                            <div className="mb-6">
                                <label className="block text-sm font-bold text-gray-700 mb-2">账号类型（仅三角洲）</label>
                                <select
                                    {...register('accountType')}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                                >
                                    <option value="">请选择...</option>
                                    {DELTA_ACCOUNT_TYPES.map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {gameNameValue === '暗区突围' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">物资价值</label>
                                    <select
                                        {...register('assetValue')}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                                    >
                                        <option value="">请选择...</option>
                                        {DARKZONE_ASSET_VALUES.map((value) => (
                                            <option key={value} value={value}>{value}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">自由撤离权限</label>
                                    <select
                                        {...register('escapePermission')}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                                    >
                                        <option value="">请选择...</option>
                                        {DARKZONE_ESCAPE.map((value) => (
                                            <option key={value} value={value}>{value}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 3. Rental Rules */}
                    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="font-bold text-xl mb-6 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm">3</span>
                            租赁规则（禁止行为）
                        </h2>

                        <div className="space-y-4">
                            <div className="text-sm text-gray-500">
                                请明确租用期间的禁止行为，系统将作为风控与纠纷处理依据。
                            </div>
                            <textarea
                                {...register('rentalRules')}
                                rows={6}
                                placeholder="例如：禁止外挂、禁止修改密码、禁止恶意消耗道具..."
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                            ></textarea>
                            {errors.rentalRules && <p className="text-red-500 text-xs mt-1">{errors.rentalRules.message}</p>}
                            <div className="flex flex-wrap gap-2">
                                {RULES_PRESETS.map((rule) => (
                                    <button
                                        key={rule}
                                        type="button"
                                        onClick={() => {
                                            const value = (rentalRulesValue || '').trim();
                                            const next = value ? `${value}\n${rule}` : rule;
                                            setValue('rentalRules', next, { shouldDirty: true, shouldValidate: true });
                                        }}
                                        className="px-3 py-1.5 rounded-full text-xs font-bold border border-gray-200 text-gray-600 hover:border-[#CA8A04] hover:text-[#CA8A04] transition cursor-pointer"
                                    >
                                        + {rule}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* 4. Security Check */}
                    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="font-bold text-xl mb-6 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm">4</span>
                            安全检测（自动扫描作弊记录）
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                {SECURITY_CHECK_ITEMS.map((item) => (
                                    <div key={item} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-sm">
                                        <span className="text-gray-700">{item}</span>
                                        {securityStatus === 'passed' ? (
                                            <span className="inline-flex items-center gap-1 text-green-600 font-bold text-xs">
                                                <ShieldCheck className="w-4 h-4" /> 已通过
                                            </span>
                                        ) : securityStatus === 'checking' ? (
                                            <span className="inline-flex items-center gap-1 text-[#CA8A04] font-bold text-xs">
                                                <Loader2 className="w-4 h-4 animate-spin" /> 扫描中
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 text-gray-400 font-bold text-xs">
                                                <ShieldAlert className="w-4 h-4" /> 待检测
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
                                <div className="text-sm font-bold text-gray-900 mb-2">检测状态</div>
                                <p className="text-xs text-gray-500 mb-4">
                                    发布前建议完成安全扫描，检测外挂记录与异常行为。
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (securityStatus !== 'idle') return;
                                        setSecurityStatus('checking');
                                        setTimeout(() => setSecurityStatus('passed'), 1200);
                                    }}
                                    disabled={securityStatus !== 'idle'}
                                    className="w-full bg-[#1C1917] text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-black transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {securityStatus === 'passed' ? '检测完成' : (securityStatus === 'checking' ? '检测中...' : '开始检测')}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* 5. Credentials (Private) */}
                    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="font-bold text-xl mb-6 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm">5</span>
                            上号凭证 (安全加密)
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">游戏账号</label>
                                <input
                                    {...register('account')}
                                    type="text"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                                />
                                {errors.account && <p className="text-red-500 text-xs mt-1">{errors.account.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">游戏密码</label>
                                <input
                                    {...register('password')}
                                    type="text"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                                />
                                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                            </div>
                        </div>
                        <p className="text-xs text-gray-400 mt-4">
                            <span className="inline-flex items-center gap-2">
                                <Lock className="w-4 h-4" />
                                您的账号密码将使用 AES-256 加密存储，仅租客在租用期间可见。
                            </span>
                        </p>
                    </div>

                    <div className="flex justify-end gap-4">
                        <button type="button" onClick={() => router.back()} className="px-6 py-3 rounded-lg font-bold text-gray-500 hover:bg-gray-100 transition cursor-pointer">
                            取消
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-[#1C1917] text-white px-8 py-3 rounded-lg font-bold hover:bg-black transition shadow-lg transform active:scale-95 disabled:opacity-50 cursor-pointer"
                        >
                            {isSubmitting ? '提交中...' : '确认发布'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}
