'use client';

import { useState } from 'react';
import { LockKeyhole, Phone, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { bindPhone, updatePassword } from '@/lib/pending-api';

export default function SettingsPage() {
    const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
    const [phone, setPhone] = useState('');

    const handlePasswordSubmit = async () => {
        if (!passwords.current || !passwords.next || !passwords.confirm) {
            toast.error('请完整填写密码信息');
            return;
        }
        if (passwords.next !== passwords.confirm) {
            toast.error('新密码两次输入不一致');
            return;
        }
        try {
            await updatePassword({ currentPassword: passwords.current, newPassword: passwords.next });
            toast.success('密码已提交更新');
            setPasswords({ current: '', next: '', confirm: '' });
        } catch {
            toast.error('暂时无法提交，请稍后重试');
        }
    };

    const handlePhoneBind = async () => {
        if (!phone) {
            toast.error('请输入手机号');
            return;
        }
        try {
            await bindPhone({ phone });
            toast.success('手机号绑定成功');
            setPhone('');
        } catch {
            toast.error('暂时无法绑定，请稍后重试');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-20">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="mb-8">
                    <div className="text-sm font-bold text-[#CA8A04] tracking-wider">安全设置</div>
                    <h1 className="font-['Russo_One'] text-3xl md:text-4xl text-gray-900 mt-2">账号安全中心</h1>
                    <p className="text-gray-500 text-sm mt-3 font-chakra">
                        修改密码与绑定手机，提升账号安全等级。
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center gap-2 text-gray-900 font-bold mb-6">
                            <LockKeyhole className="w-5 h-5 text-[#CA8A04]" />
                            修改密码
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">当前密码</label>
                                <input
                                    type="password"
                                    value={passwords.current}
                                    onChange={(e) => setPasswords((prev) => ({ ...prev, current: e.target.value }))}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">新密码</label>
                                <input
                                    type="password"
                                    value={passwords.next}
                                    onChange={(e) => setPasswords((prev) => ({ ...prev, next: e.target.value }))}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">确认新密码</label>
                                <input
                                    type="password"
                                    value={passwords.confirm}
                                    onChange={(e) => setPasswords((prev) => ({ ...prev, confirm: e.target.value }))}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={handlePasswordSubmit}
                                className="w-full bg-[#1C1917] text-white px-4 py-3 rounded-lg text-sm font-bold hover:bg-black transition cursor-pointer"
                            >
                                保存密码
                            </button>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center gap-2 text-gray-900 font-bold mb-6">
                            <Phone className="w-5 h-5 text-[#CA8A04]" />
                            绑定手机号
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">手机号</label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="请输入手机号"
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#CA8A04]"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={handlePhoneBind}
                                className="w-full bg-[#CA8A04] text-white px-4 py-3 rounded-lg text-sm font-bold hover:bg-yellow-600 transition cursor-pointer"
                            >
                                绑定手机
                            </button>
                            <div className="text-xs text-gray-500 flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-[#CA8A04]" />
                                绑定后可用于登录验证与找回密码。
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
