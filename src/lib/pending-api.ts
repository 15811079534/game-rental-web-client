import api from '@/lib/api';
import type { ApiResponse, GameAccount, Order } from '@/types';

export type FavoriteAccount = Pick<GameAccount, 'id' | 'title' | 'gameName' | 'hourlyPrice' | 'images'>;

export type SystemNotice = {
    id: number;
    title: string;
    content: string;
    time: string;
    level: 'info' | 'warning' | 'success';
    action: string;
};

export type RenterMessage = {
    id: number;
    name: string;
    content: string;
    time: string;
    unread: boolean;
};

export type AuditAccount = {
    id: number;
    title: string;
    gameName: string;
    hourlyPrice: number;
    status: 'AUDITING' | 'ACTIVE' | 'RENTED' | 'OFFLINE';
    ownerId: number;
};

export type DisputeItem = {
    id: number;
    orderNo: string;
    renter: string;
    reason: string;
    status: 'PENDING' | 'RESOLVED';
    amount: number;
};

export type OwnerOrder = {
    id: string;
    title: string;
    status: 'PENDING_SHIP' | 'RENTING' | 'SETTLED' | string;
    amount: number;
};

export type OwnerEarningsSummary = {
    todayEarnings: number;
    totalEarnings: number;
    rentingCount: number;
    pendingSettlementCount: number;
};

export const getFavoriteAccounts = async (): Promise<FavoriteAccount[]> => {
    const res = await api.get<ApiResponse<FavoriteAccount[]>>('/users/me/favorites');
    return res.data ?? [];
};

export const addFavorite = async (accountId: number): Promise<void> => {
    await api.post<ApiResponse<null>>('/users/me/favorites', { accountId });
};

export const removeFavorite = async (accountId: number): Promise<void> => {
    await api.delete<ApiResponse<null>>(`/users/me/favorites/${accountId}`);
};

export const reportAccount = async (accountId: number): Promise<void> => {
    await api.post<ApiResponse<null>>(`/accounts/${accountId}/report`);
};

export const getSystemNotices = async (): Promise<SystemNotice[]> => {
    const res = await api.get<ApiResponse<SystemNotice[]>>('/messages/system');
    return res.data ?? [];
};

export const getRenterMessages = async (): Promise<RenterMessage[]> => {
    const res = await api.get<ApiResponse<RenterMessage[]>>('/messages/renter');
    return res.data ?? [];
};

export const getAuditQueue = async (): Promise<AuditAccount[]> => {
    const res = await api.get<ApiResponse<AuditAccount[]>>('/admin/audit/accounts');
    return res.data ?? [];
};

export const getDisputeQueue = async (): Promise<DisputeItem[]> => {
    const res = await api.get<ApiResponse<DisputeItem[]>>('/admin/disputes');
    return res.data ?? [];
};

export const getOrderDetail = async (orderId: number): Promise<Order> => {
    const res = await api.get<ApiResponse<Order>>(`/orders/${orderId}`);
    return res.data;
};

export const getOwnerOrders = async (): Promise<OwnerOrder[]> => {
    const res = await api.get<ApiResponse<OwnerOrder[]>>('/orders/owner');
    return res.data ?? [];
};

export const getOwnerEarningsSummary = async (): Promise<OwnerEarningsSummary> => {
    const res = await api.get<ApiResponse<OwnerEarningsSummary>>('/owner/earnings/summary');
    return res.data;
};

export const getOwnerEarningsTrend = async (range: 'week' | 'month'): Promise<number[]> => {
    const res = await api.get<ApiResponse<number[]>>('/owner/earnings/trend', {
        params: { range }
    });
    return res.data ?? [];
};

export const updatePassword = async (payload: { currentPassword: string; newPassword: string }): Promise<void> => {
    await api.post<ApiResponse<null>>('/users/password', payload);
};

export const bindPhone = async (payload: { phone: string }): Promise<void> => {
    await api.post<ApiResponse<null>>('/users/bind-phone', payload);
};

export const withdrawBalance = async (amount: number): Promise<void> => {
    await api.post<ApiResponse<null>>('/wallet/withdraw', null, {
        params: { amount }
    });
};

export const rechargeBalance = async (amount: number): Promise<void> => {
    await api.post<ApiResponse<null>>('/wallet/recharge', null, {
        params: { amount }
    });
};

export const completeOrder = async (orderId: number): Promise<void> => {
    await api.post<ApiResponse<null>>(`/orders/${orderId}/complete`);
};

export const cancelOrder = async (orderId: number): Promise<void> => {
    await api.post<ApiResponse<null>>(`/orders/${orderId}/cancel`);
};

export const extendOrder = async (payload: { orderId: number; durationHours: number }): Promise<void> => {
    await api.post<ApiResponse<null>>(`/orders/${payload.orderId}/extend`, {
        durationHours: payload.durationHours
    });
};

export const createDispute = async (payload: { orderId: number; reason: string; evidenceImgs?: string[] }): Promise<void> => {
    await api.post<ApiResponse<null>>(`/orders/${payload.orderId}/dispute`, {
        reason: payload.reason,
        evidenceImgs: payload.evidenceImgs ?? []
    });
};

export const markMessageRead = async (id: number): Promise<void> => {
    await api.post<ApiResponse<null>>(`/messages/${id}/read`);
};

export const replyMessage = async (payload: { messageId: number; content: string }): Promise<void> => {
    await api.post<ApiResponse<null>>('/messages/reply', payload);
};

export const offlineAccount = async (accountId: number): Promise<void> => {
    await api.post<ApiResponse<null>>(`/accounts/${accountId}/offline`);
};

export const updateAccount = async (
    accountId: number,
    payload: Partial<Pick<GameAccount,
        'gameName' |
        'title' |
        'description' |
        'level' |
        'hourlyPrice' |
        'deposit' |
        'depositRatio' |
        'images' |
        'rentalRules' |
        'tags' |
        'accountType' |
        'assetValue' |
        'escapePermission'
    >>
): Promise<void> => {
    await api.put<ApiResponse<null>>(`/accounts/${accountId}`, payload);
};
