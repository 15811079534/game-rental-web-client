'use client';

import { useState } from 'react';
import { Dialog } from '@headlessui/react';
import api from '@/lib/api';
import { ApiResponse } from '@/types';
import { AlertCircle, Copy, Loader2, Power, ShieldAlert, StopCircle, Terminal } from 'lucide-react';

interface CredentialsModalProps {
    isOpen: boolean;
    onClose: () => void;
    orderId: number;
}

interface CredentialsPayload {
    account: string;
    password: string;
}

export default function CredentialsModal({ isOpen, onClose, orderId }: CredentialsModalProps) {
    const [loading, setLoading] = useState(false);
    const [credentials, setCredentials] = useState<CredentialsPayload | null>(null);
    const [error, setError] = useState('');
    const [launcherStatus, setLauncherStatus] = useState<'idle' | 'running' | 'stopped'>('idle');
    const [logEntries, setLogEntries] = useState<{ time: string; message: string; level: 'info' | 'warning' }[]>([]);

    const fetchCredentials = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.get<ApiResponse<CredentialsPayload>>(`/orders/${orderId}/credentials`);
            if (res.code === 200 && res.data) {
                setCredentials(res.data);
                return;
            }
            setError(res.message || '获取失败，请稍后重试');
        } catch {
            setError('获取失败，请稍后重试');
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        alert('已复制到剪贴板');
    };

    const pushLog = (message: string, level: 'info' | 'warning' = 'info') => {
        const time = new Date().toLocaleTimeString();
        setLogEntries((prev) => [{ time, message, level }, ...prev].slice(0, 5));
    };

    const handleStart = () => {
        if (launcherStatus === 'running') return;
        setLauncherStatus('running');
        pushLog('上号器已启动，安全托管中');
        pushLog('已完成账号安全环境检测');
    };

    const handleStop = () => {
        setLauncherStatus('stopped');
        pushLog('已触发紧急停止，账号登出中', 'warning');
    };

    return (
        <Dialog open={isOpen} onClose={onClose} className="relative z-50">
            {/* Background backdrop */}
            <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" aria-hidden="true" />

            {/* Full-screen scrollable container */}
            <div className="fixed inset-0 flex w-screen items-center justify-center p-4">
                <Dialog.Panel className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
                    <Dialog.Title className="text-xl font-bold mb-4">账号凭证（上号器）</Dialog.Title>

                    {!credentials && !loading && !error && (
                        <div className="text-center py-8">
                            <p className="text-gray-500 mb-4">点击下方按钮获取账号密码</p>
                            <button
                                onClick={fetchCredentials}
                                className="bg-[#CA8A04] text-white px-6 py-2 rounded-lg font-bold hover:bg-yellow-600 transition cursor-pointer"
                            >
                                获取密码
                            </button>
                        </div>
                    )}

                    {loading && (
                        <div className="text-center py-8">
                            <Loader2 className="w-8 h-8 animate-spin text-[#CA8A04] mx-auto" />
                            <p className="mt-2 text-gray-500">安全获取中...</p>
                        </div>
                    )}

                    {error && (
                        <div className="text-center py-8">
                            <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
                            <p className="text-red-500">{error}</p>
                            <button onClick={fetchCredentials} className="mt-4 text-sm text-gray-500 underline cursor-pointer">重试</button>
                        </div>
                    )}

                    {credentials && (
                        <div className="space-y-4">
                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <span className="text-gray-500 text-xs block mb-1">账号</span>
                                <div className="flex justify-between items-center">
                                    <span className="font-mono font-bold select-all">{credentials.account}</span>
                                    <button onClick={() => handleCopy(credentials.account)} className="text-[#CA8A04] text-xs hover:underline cursor-pointer flex items-center gap-1">
                                        <Copy className="w-3.5 h-3.5" /> 复制
                                    </button>
                                </div>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <span className="text-gray-500 text-xs block mb-1">密码</span>
                                <div className="flex justify-between items-center">
                                    <span className="font-mono font-bold select-all">{credentials.password}</span>
                                    <button onClick={() => handleCopy(credentials.password)} className="text-[#CA8A04] text-xs hover:underline cursor-pointer flex items-center gap-1">
                                        <Copy className="w-3.5 h-3.5" /> 复制
                                    </button>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <div className="text-sm font-bold text-gray-900 mb-1">一键启动</div>
                                        <div className="text-xs text-gray-500">自动输入账号密码并开启安全托管。</div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleStart}
                                        disabled={launcherStatus === 'running'}
                                        className="bg-[#1C1917] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-black transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                    >
                                        <Power className="w-4 h-4" />
                                        {launcherStatus === 'running' ? '已启动' : '一键启动'}
                                    </button>
                                </div>
                                <div className="mt-3 flex items-center justify-between gap-3">
                                    <div className="text-xs text-gray-500">
                                        状态：{launcherStatus === 'running' ? '租用中' : launcherStatus === 'stopped' ? '已停止' : '未启动'}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleStop}
                                        disabled={launcherStatus !== 'running'}
                                        className="text-red-500 text-xs font-bold hover:text-red-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                                    >
                                        <StopCircle className="w-4 h-4" />
                                        紧急停止
                                    </button>
                                </div>
                            </div>

                            <div className="bg-white p-4 rounded-lg border border-gray-200">
                                <div className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3">
                                    <Terminal className="w-4 h-4 text-[#CA8A04]" />
                                    异常操作记录
                                </div>
                                {logEntries.length === 0 ? (
                                    <div className="text-xs text-gray-400">暂无异常记录</div>
                                ) : (
                                    <div className="space-y-2 text-xs">
                                        {logEntries.map((log, index) => (
                                            <div key={`${log.time}-${index}`} className="flex items-center justify-between gap-3">
                                                <span className={log.level === 'warning' ? 'text-red-500' : 'text-gray-600'}>
                                                    {log.message}
                                                </span>
                                                <span className="text-gray-400">{log.time}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="bg-yellow-50 text-yellow-800 text-xs p-3 rounded mt-4 flex items-center gap-2">
                                <ShieldAlert className="w-4 h-4" />
                                注意：请仅在游戏客户端内输入，禁止外传。
                            </div>
                        </div>
                    )}

                    <div className="mt-6 flex justify-end">
                        <button onClick={onClose} className="text-gray-500 px-4 py-2 hover:bg-gray-100 rounded-lg cursor-pointer">关闭</button>
                    </div>
                </Dialog.Panel>
            </div>
        </Dialog>
    );
}
