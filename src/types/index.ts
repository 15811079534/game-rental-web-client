/**
 * 用户类型
 */
export interface User {
    id: number;
    nickname: string;
    role: 'USER' | 'ADMIN';
    isVerified?: boolean;
}

/**
 * 游戏账号类型
 */
export interface GameAccount {
    id: number;
    ownerId?: number;
    gameName: string;
    title: string;
    description?: string;
    level?: string;
    hourlyPrice: number;
    deposit: number;
    depositRatio?: number;
    rentalRules?: string;
    accountType?: string;
    assetValue?: string;
    escapePermission?: string;
    status: 'AUDITING' | 'ACTIVE' | 'RENTED' | 'OFFLINE' | 'REJECTED';
    images?: string[];
    rating?: number;
    tags?: string[];
    rentCount?: number;
    ownerCreditScore?: number;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * 订单类型
 */
export interface Order {
    id: number;
    orderNo: string;
    accountId: number;
    accountTitle?: string;
    accountGameName?: string;
    renterId?: number;
    status: 'PENDING' | 'PAID' | 'RENTING' | 'COMPLETED' | 'DISPUTE' | 'CANCELLED' | 'REFUNDED';
    rentAmount?: number;
    depositAmount?: number;
    totalAmount: number;
    durationHours?: number;
    startTime?: string;
    endTime?: string;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * API 统一响应格式
 */
export interface ApiResponse<T> {
    code: number;
    message: string;
    data: T;
}

/**
 * 登录响应
 */
export interface LoginResponse {
    token: string;
    userId: number;
    nickname: string;
    role: string;
}
