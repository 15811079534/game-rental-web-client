'use client';

import { FileText, Shield, UserCheck } from 'lucide-react';

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-20">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="mb-8">
                    <div className="text-sm font-bold text-[#CA8A04] tracking-wider">关于我们</div>
                    <h1 className="font-['Russo_One'] text-3xl md:text-4xl text-gray-900 mt-2">平台规则与隐私政策</h1>
                    <p className="text-gray-500 text-sm mt-3 font-chakra">
                        我们以账号安全与资金安全为核心，提供透明的租赁规则与隐私保护措施。
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6">
                    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center gap-2 text-gray-900 font-bold mb-4">
                            <FileText className="w-5 h-5 text-[#CA8A04]" />
                            平台规则
                        </div>
                        <ul className="space-y-3 text-sm text-gray-600">
                            <li>1. 租客需遵守租赁规则，禁止外挂、脚本或任何破坏账号安全的行为。</li>
                            <li>2. 号主需提供真实账号信息，虚假描述或违规账号将被下架处理。</li>
                            <li>3. 平台对订单状态与押金结算保留最终解释权。</li>
                        </ul>
                    </section>

                    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center gap-2 text-gray-900 font-bold mb-4">
                            <Shield className="w-5 h-5 text-[#CA8A04]" />
                            隐私政策
                        </div>
                        <ul className="space-y-3 text-sm text-gray-600">
                            <li>1. 平台仅在必要范围内采集用户信息，用于实名认证与安全风控。</li>
                            <li>2. 账号凭证采用加密存储，不对外公开明文信息。</li>
                            <li>3. 用户可随时申请删除个人数据或注销账号。</li>
                        </ul>
                    </section>

                    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center gap-2 text-gray-900 font-bold mb-4">
                            <UserCheck className="w-5 h-5 text-[#CA8A04]" />
                            合规与安全
                        </div>
                        <p className="text-sm text-gray-600">
                            我们遵循零信任安全原则，所有关键操作均有风控审计记录，保障用户权益与平台资产安全。
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
}
