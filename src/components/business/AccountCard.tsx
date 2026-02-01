'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { GameAccount } from '@/types';

/**
 * 账号卡片 Props
 */
interface AccountCardProps {
    id: number;
    title: string;
    gameName: string;
    hourlyPrice: number;
    images?: string[];
    status?: GameAccount['status'];
    rating?: number;
    tags?: string[];
}

/**
 * 游戏账号展示卡片
 */
export default function AccountCard({
    id,
    title,
    gameName,
    hourlyPrice,
    images,
    status,
    rating,
    tags
}: AccountCardProps) {
    // 默认占位图
    const bgImage = images && images.length > 0 && images[0]
        ? images[0]
        : '/placeholder-game.jpg';

    const statusMap: Record<string, { label: string; className: string }> = {
        AUDITING: { label: '审核中', className: 'bg-yellow-100 text-yellow-700' },
        RENTED: { label: '出租中', className: 'bg-blue-100 text-blue-700' },
        OFFLINE: { label: '已下架', className: 'bg-gray-200 text-gray-600' },
        REJECTED: { label: '已驳回', className: 'bg-red-100 text-red-600' }
    };
    const statusInfo = status ? statusMap[status] : null;
    const displayTags = (tags && tags.length > 0 ? tags : ['高等级', '皮肤全']).slice(0, 2);
    const ratingLabel = typeof rating === 'number' ? rating.toFixed(1) : '暂无评分';

    return (
        <Link
            href={`/accounts/${id}`}
            className="group block bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-xl hover:border-[#CA8A04] transition-all duration-300 transform hover:-translate-y-1"
        >
            {/* 图片区域 */}
            <div className="relative h-48 overflow-hidden bg-gray-900">
                <Image
                    src={bgImage}
                    alt={title}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover group-hover:scale-110 transition duration-500 opacity-90 group-hover:opacity-100"
                    unoptimized={bgImage.startsWith('http')}
                />
                <div className="absolute top-3 left-3 bg-[#CA8A04] text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg uppercase tracking-wider">
                    {gameName}
                </div>
                {statusInfo && status !== 'ACTIVE' && (
                    <div className={`absolute top-3 right-3 text-[10px] font-bold px-2 py-1 rounded shadow-lg ${statusInfo.className}`}>
                        {statusInfo.label}
                    </div>
                )}
            </div>

            {/* 信息区域 */}
            <div className="p-4">
                <h3 className="font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-[#CA8A04] transition">
                    {title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-[#CA8A04]" />
                        <span>{ratingLabel}</span>
                    </div>
                    {status === 'ACTIVE' && (
                        <span className="text-green-600">可租</span>
                    )}
                </div>
                <div className="flex items-center justify-between mt-3">
                    <div className="text-xs text-gray-500 font-medium">租金</div>
                    <div className="flex items-baseline gap-1">
                        <span className="text-[#CA8A04] font-bold text-lg">¥{hourlyPrice}</span>
                        <span className="text-gray-400 text-xs">/ 小时</span>
                    </div>
                </div>
            </div>

            {/* 标签 */}
            <div className="px-4 pb-4">
                <div className="flex gap-2">
                    {displayTags.map((tag) => (
                        <span
                            key={tag}
                            className="bg-gray-100 text-gray-500 text-[10px] px-2 py-0.5 rounded border border-gray-200"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            </div>
        </Link>
    );
}
