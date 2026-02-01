'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import api from '@/lib/api';
import AccountCard from '@/components/business/AccountCard';
import { ApiResponse, GameAccount } from '@/types';
import { ArrowDown, ArrowUp, ArrowUpDown, Clock, Filter, Search, Star, X } from 'lucide-react';

// Games options
const GAMES = ['全部', '三角洲行动', '暗区突围', '使命召唤', '无畏契约', 'CFHD', '绝地求生'];
const SORT_OPTIONS = [
    { id: 'price', label: '价格', defaultOrder: 'asc' as const },
    { id: 'rating', label: '评分', defaultOrder: 'desc' as const },
    { id: 'latest', label: '最新上架', defaultOrder: 'desc' as const }
];
const TAG_OPTIONS = ['无封号记录', '职业选手账号'];
const DELTA_ACCOUNT_TYPES = ['全部', '突击型', '狙击型', '战术支援', '综合型'];
const DELTA_RENT_PRESETS = [
    { label: '0-10 元', min: 0, max: 10 },
    { label: '10-20 元', min: 10, max: 20 },
    { label: '20+ 元', min: 20, max: undefined }
];
const DARKZONE_ASSET_VALUES = ['全部', '低', '中', '高', '顶配'];
const DARKZONE_ESCAPE = ['全部', '有自由撤离', '无自由撤离'];

type SearchAccount = GameAccount & {
    tags?: string[];
    rating?: number;
    createdAt?: string;
    updatedAt?: string;
};

type SearchPayload = {
    keyword?: string;
    gameName?: string;
    minPrice?: number;
    maxPrice?: number;
    sortBy?: 'price' | 'rating' | 'latest';
    sortOrder?: 'asc' | 'desc';
    tags?: string[];
    accountType?: string;
    assetValue?: string;
    escapePermission?: string;
};

export default function SearchPage() {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const urlKeyword = searchParams.get('q') || '';
    const urlGame = searchParams.get('game') || '全部';
    const initialGame = GAMES.includes(urlGame) ? urlGame : '全部';
    const hasKeyword = urlKeyword.trim().length > 0;
    const isAccountsRoute = pathname === '/accounts';
    const pageTitle = isAccountsRoute && !hasKeyword ? '游戏账号' : '搜索结果';

    // Filter states
    const [keyword, setKeyword] = useState(urlKeyword);
    const [selectedGame, setSelectedGame] = useState(initialGame);
    const [priceRange, setPriceRange] = useState<{ min?: number, max?: number }>({});
    const [sortBy, setSortBy] = useState<'price' | 'rating' | 'latest'>('latest');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [deltaAccountType, setDeltaAccountType] = useState('全部');
    const [darkzoneAssetValue, setDarkzoneAssetValue] = useState('全部');
    const [darkzoneEscape, setDarkzoneEscape] = useState('全部');
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
    const isInitialMount = useRef(true);

    // Fetch accounts using search API
    const searchAccounts = async (payload: SearchPayload): Promise<SearchAccount[]> => {
        const res = await api.post<ApiResponse<SearchAccount[]>>('/accounts/search', payload);
        return res.data ?? [];
    };

    // Use query for initial load and mutation for updates
    const { data: initialAccounts, isLoading } = useQuery<SearchAccount[]>({
        queryKey: ['search', urlKeyword],
        queryFn: () => searchAccounts({ keyword: urlKeyword })
    });

    const mutation = useMutation<SearchAccount[], Error, SearchPayload>({
        mutationFn: searchAccounts
    });

    const results = useMemo(
        () => mutation.data ?? initialAccounts ?? [],
        [mutation.data, initialAccounts]
    );

    const syncUrl = useCallback((payload: SearchPayload) => {
        const params = new URLSearchParams();
        if (payload.keyword) {
            params.set('q', payload.keyword);
        }
        if (payload.gameName) {
            params.set('game', payload.gameName);
        }
        const queryString = params.toString();
        // Use window.history to avoid triggering React re-renders
        const newUrl = queryString ? `${pathname}?${queryString}` : pathname;
        window.history.replaceState(null, '', newUrl);
    }, [pathname]);

    // Handle Search/Filter
    const handleSearch = useCallback(() => {
        const accountType = selectedGame === '三角洲行动' && deltaAccountType !== '全部'
            ? deltaAccountType
            : undefined;
        const assetValue = selectedGame === '暗区突围' && darkzoneAssetValue !== '全部'
            ? darkzoneAssetValue
            : undefined;
        const escapePermission = selectedGame === '暗区突围' && darkzoneEscape !== '全部'
            ? darkzoneEscape
            : undefined;

        const payload: SearchPayload = {
            keyword: keyword || undefined,
            gameName: selectedGame !== '全部' ? selectedGame : undefined,
            minPrice: priceRange.min,
            maxPrice: priceRange.max,
            sortBy,
            sortOrder,
            tags: selectedTags.length > 0 ? selectedTags : undefined,
            accountType,
            assetValue,
            escapePermission
        };

        mutation.mutate(payload);
        syncUrl(payload);
    }, [
        keyword,
        selectedGame,
        priceRange.min,
        priceRange.max,
        sortBy,
        sortOrder,
        selectedTags,
        deltaAccountType,
        darkzoneAssetValue,
        darkzoneEscape,
        mutation,
        syncUrl
    ]);

    const handleClearFilters = () => {
        setSelectedGame('全部');
        setPriceRange({});
        setSortBy('latest');
        setSortOrder('desc');
        setSelectedTags([]);
        setDeltaAccountType('全部');
        setDarkzoneAssetValue('全部');
        setDarkzoneEscape('全部');

        const payload: SearchPayload = {
            keyword: keyword || undefined
        };
        mutation.mutate(payload);
        syncUrl(payload);
        setMobileFiltersOpen(false);
    };

    // Auto-search when filters change (skip initial mount to avoid double fetch)
    useEffect(() => {
        // Skip on initial mount
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const hasFilters = selectedGame !== '全部'
            || priceRange.min
            || priceRange.max
            || sortBy !== 'latest'
            || sortOrder !== 'desc'
            || selectedTags.length > 0
            || (selectedGame === '三角洲行动' && deltaAccountType !== '全部')
            || (selectedGame === '暗区突围' && (darkzoneAssetValue !== '全部' || darkzoneEscape !== '全部'));

        if (hasFilters) {
            // Build payload inline to avoid dependency on handleSearch
            const accountType = selectedGame === '三角洲行动' && deltaAccountType !== '全部'
                ? deltaAccountType
                : undefined;
            const assetValue = selectedGame === '暗区突围' && darkzoneAssetValue !== '全部'
                ? darkzoneAssetValue
                : undefined;
            const escapePermission = selectedGame === '暗区突围' && darkzoneEscape !== '全部'
                ? darkzoneEscape
                : undefined;

            const payload: SearchPayload = {
                keyword: keyword || undefined,
                gameName: selectedGame !== '全部' ? selectedGame : undefined,
                minPrice: priceRange.min,
                maxPrice: priceRange.max,
                sortBy,
                sortOrder,
                tags: selectedTags.length > 0 ? selectedTags : undefined,
                accountType,
                assetValue,
                escapePermission
            };

            mutation.mutate(payload);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedGame, priceRange.min, priceRange.max, sortBy, sortOrder, selectedTags, deltaAccountType, darkzoneAssetValue, darkzoneEscape]);

    const sortedResults = useMemo(() => {
        if (!results || results.length === 0) return [];

        const hasTagData = results.some((account) => Array.isArray(account.tags));
        const filtered = (selectedTags.length > 0 && hasTagData)
            ? results.filter((account) => {
                const tags = account.tags;
                if (!tags) return false;
                return selectedTags.some((tag) => tags.includes(tag));
            })
            : results;

        const sorted = [...filtered];
        const getRating = (account: SearchAccount) => account.rating ?? 0;
        const getLatest = (account: SearchAccount) => {
            const createdAt = account.createdAt || account.updatedAt;
            if (createdAt) return new Date(createdAt).getTime();
            return account.id;
        };

        sorted.sort((a, b) => {
            if (sortBy === 'price') {
                return sortOrder === 'asc'
                    ? a.hourlyPrice - b.hourlyPrice
                    : b.hourlyPrice - a.hourlyPrice;
            }
            if (sortBy === 'rating') {
                return getRating(b) - getRating(a);
            }
            return getLatest(b) - getLatest(a);
        });

        return sorted;
    }, [results, selectedTags, sortBy, sortOrder]);

    const handleSortChange = (nextSort: typeof sortBy) => {
        const nextOption = SORT_OPTIONS.find((option) => option.id === nextSort);

        if (sortBy === nextSort) {
            if (nextSort === 'price') {
                setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
            }
            return;
        }

        setSortBy(nextSort);
        setSortOrder(nextOption?.defaultOrder ?? 'desc');
    };

    const toggleTag = (tag: string) => {
        setSelectedTags((prev) => (
            prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
        ));
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20 pt-24">
            <div className="container mx-auto px-4">

                {/* Mobile Filter Toggle */}
                <div className="lg:hidden mb-4 flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
                    <span className="font-bold text-gray-700">筛选条件</span>
                    <button
                        type="button"
                        onClick={() => setMobileFiltersOpen(true)}
                        className="text-[#CA8A04] font-bold text-sm flex items-center gap-1 cursor-pointer"
                    >
                        展开 <Filter className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">

                    {/* Sidebar Filters */}
                    {mobileFiltersOpen && (
                        <div
                            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
                            onClick={() => setMobileFiltersOpen(false)}
                        />
                    )}
                    <aside
                        className={`w-full lg:w-64 flex-shrink-0 space-y-6 ${
                            mobileFiltersOpen ? 'fixed inset-y-0 left-0 z-50 bg-white p-6 overflow-y-auto' : 'hidden'
                        } lg:static lg:block lg:p-0 lg:bg-transparent`}
                    >
                        <div className="lg:hidden flex items-center justify-between mb-2">
                            <div className="font-bold text-gray-900">筛选条件</div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleClearFilters}
                                    className="text-xs font-bold text-gray-500 hover:text-[#CA8A04] cursor-pointer"
                                >
                                    清空
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setMobileFiltersOpen(false)}
                                    className="text-xs font-bold text-gray-700 hover:text-[#CA8A04] flex items-center gap-1 cursor-pointer"
                                >
                                    关闭 <X className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                        {/* Search Input */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-4">关键词</h3>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={keyword}
                                    onChange={(e) => setKeyword(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    placeholder="搜索账号..."
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:border-[#CA8A04] outline-none transition"
                                />
                                <button
                                    onClick={handleSearch}
                                    className="absolute right-2 top-2 text-gray-400 hover:text-[#CA8A04] cursor-pointer"
                                >
                                    <Search className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Game Category */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-4">游戏分类</h3>
                            <div className="space-y-2">
                                {GAMES.map(game => (
                                    <label key={game} className="flex items-center gap-3 cursor-pointer group">
                                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${selectedGame === game ? 'border-[#CA8A04]' : 'border-gray-300 group-hover:border-[#CA8A04]'}`}>
                                            {selectedGame === game && <div className="w-2 h-2 rounded-full bg-[#CA8A04]"></div>}
                                        </div>
                                        <input
                                            type="radio"
                                            name="game"
                                            value={game}
                                            checked={selectedGame === game}
                                            onChange={(e) => setSelectedGame(e.target.value)}
                                            className="hidden"
                                        />
                                        <span className={`text-sm ${selectedGame === game ? 'font-bold text-gray-900' : 'text-gray-600 group-hover:text-gray-900'}`}>{game}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Game Specific Filters */}
                        {selectedGame === '三角洲行动' && (
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                <h3 className="font-bold text-gray-900 mb-4">三角洲行动筛选</h3>
                                <div className="text-xs text-gray-500 mb-3">账号类型</div>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {DELTA_ACCOUNT_TYPES.map((type) => {
                                        const active = deltaAccountType === type;
                                        return (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() => setDeltaAccountType(type)}
                                                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${active ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-[#CA8A04] hover:text-[#CA8A04]'}`}
                                            >
                                                {type}
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="text-xs text-gray-500 mb-3">租金范围快捷</div>
                                <div className="flex flex-wrap gap-2">
                                    {DELTA_RENT_PRESETS.map((preset) => (
                                        <button
                                            key={preset.label}
                                            type="button"
                                            onClick={() => setPriceRange({ min: preset.min, max: preset.max })}
                                            className="px-3 py-1.5 rounded-full text-xs font-bold border border-gray-200 text-gray-600 hover:border-[#CA8A04] hover:text-[#CA8A04] transition cursor-pointer"
                                        >
                                            {preset.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {selectedGame === '暗区突围' && (
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                <h3 className="font-bold text-gray-900 mb-4">暗区突围筛选</h3>
                                <div className="text-xs text-gray-500 mb-3">物资价值</div>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {DARKZONE_ASSET_VALUES.map((value) => {
                                        const active = darkzoneAssetValue === value;
                                        return (
                                            <button
                                                key={value}
                                                type="button"
                                                onClick={() => setDarkzoneAssetValue(value)}
                                                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${active ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-[#CA8A04] hover:text-[#CA8A04]'}`}
                                            >
                                                {value}
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="text-xs text-gray-500 mb-3">自由撤离权限</div>
                                <div className="flex flex-wrap gap-2">
                                    {DARKZONE_ESCAPE.map((value) => {
                                        const active = darkzoneEscape === value;
                                        return (
                                            <button
                                                key={value}
                                                type="button"
                                                onClick={() => setDarkzoneEscape(value)}
                                                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${active ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-[#CA8A04] hover:text-[#CA8A04]'}`}
                                            >
                                                {value}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Price Range */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-4">价格区间 (元/时)</h3>
                            <div className="flex items-center gap-2 mb-4">
                                <input
                                    type="number"
                                    placeholder="Min"
                                    className="w-full border border-gray-200 rounded px-3 py-2 text-sm outline-none focus:border-[#CA8A04]"
                                    onChange={(e) => setPriceRange({ ...priceRange, min: Number(e.target.value) || undefined })}
                                />
                                <span className="text-gray-400">-</span>
                                <input
                                    type="number"
                                    placeholder="Max"
                                    className="w-full border border-gray-200 rounded px-3 py-2 text-sm outline-none focus:border-[#CA8A04]"
                                    onChange={(e) => setPriceRange({ ...priceRange, max: Number(e.target.value) || undefined })}
                                />
                            </div>
                            <button
                                onClick={handleSearch}
                                className="w-full bg-gray-100 text-gray-600 font-bold py-2 rounded-lg text-sm hover:bg-gray-200"
                            >
                                应用筛选
                            </button>
                        </div>

                        {/* Tag Filter */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-4">标签筛选</h3>
                            <div className="flex flex-wrap gap-2">
                                {TAG_OPTIONS.map((tag) => {
                                    const isActive = selectedTags.includes(tag);
                                    return (
                                        <button
                                            key={tag}
                                            type="button"
                                            onClick={() => toggleTag(tag)}
                                            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA8A04] focus-visible:ring-offset-2 focus-visible:ring-offset-white ${isActive ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-[#CA8A04] hover:text-[#CA8A04]'}`}
                                        >
                                            {tag}
                                        </button>
                                    );
                                })}
                            </div>
                            {selectedTags.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setSelectedTags([])}
                                    className="mt-4 text-xs font-bold text-gray-500 hover:text-[#CA8A04] transition cursor-pointer"
                                >
                                    清空标签
                                </button>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={handleClearFilters}
                            className="hidden lg:block w-full bg-gray-900 text-white py-2 rounded-lg text-sm font-bold hover:bg-black transition cursor-pointer"
                        >
                            清空筛选
                        </button>
                    </aside>

                    {/* Main Results */}
                    <div className="flex-grow">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
                        <div className="flex items-center gap-4">
                            <h2 className="font-bold text-xl text-gray-800">{pageTitle}</h2>
                            <span className="text-gray-500 text-sm">
                                共找到 <strong className="text-black">{sortedResults.length || 0}</strong> 个账号
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <span className="text-sm font-bold text-gray-500">排序方式</span>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleSortChange('price')}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA8A04] focus-visible:ring-offset-2 focus-visible:ring-offset-gray-50 ${sortBy === 'price' ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-white text-gray-600 border-gray-200 hover:border-[#CA8A04] hover:text-[#CA8A04]'}`}
                                >
                                    {sortBy === 'price'
                                        ? (sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />)
                                        : <ArrowUpDown className="w-3.5 h-3.5" />
                                    }
                                    价格
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleSortChange('rating')}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA8A04] focus-visible:ring-offset-2 focus-visible:ring-offset-gray-50 ${sortBy === 'rating' ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-white text-gray-600 border-gray-200 hover:border-[#CA8A04] hover:text-[#CA8A04]'}`}
                                >
                                    <Star className="w-3.5 h-3.5" />
                                    评分
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleSortChange('latest')}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CA8A04] focus-visible:ring-offset-2 focus-visible:ring-offset-gray-50 ${sortBy === 'latest' ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-white text-gray-600 border-gray-200 hover:border-[#CA8A04] hover:text-[#CA8A04]'}`}
                                >
                                    <Clock className="w-3.5 h-3.5" />
                                    最新上架
                                </button>
                            </div>
                        </div>
                    </div>

                        {(isLoading || mutation.isPending) ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[1, 2, 3, 4, 5, 6].map(i => (
                                    <div key={i} className="bg-white rounded-xl h-72 animate-pulse shadow-sm p-4">
                                        <div className="bg-gray-200 h-40 rounded-lg mb-4"></div>
                                        <div className="bg-gray-200 h-6 w-3/4 mb-2 rounded"></div>
                                        <div className="bg-gray-200 h-4 w-1/2 rounded"></div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <>
                                {sortedResults.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {sortedResults.map((acc) => (
                                            <AccountCard
                                                key={acc.id}
                                                id={acc.id}
                                                title={acc.title}
                                                gameName={acc.gameName}
                                                hourlyPrice={acc.hourlyPrice}
                                                images={acc.images}
                                                status={acc.status}
                                                rating={acc.rating}
                                                tags={acc.tags}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                                        <div className="text-gray-200 mb-4 flex justify-center">
                                            <Search className="w-14 h-14" />
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-800 mb-2">未找到相关账号</h3>
                                        <p className="text-gray-500">
                                            尝试更换关键词或减少筛选条件
                                        </p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
