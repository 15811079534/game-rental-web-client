import { test, expect } from '@playwright/test';

// Generate unique suffix to allow repeated runs
const SUFFIX = Date.now();
const OWNER = {
    username: `owner_${SUFFIX}`,
    nickname: `Owner_${SUFFIX}`,
    password: 'password123',
};
const RENTER = {
    username: `renter_${SUFFIX}`,
    nickname: `Renter_${SUFFIX}`,
    password: 'password123',
};

test.describe('Rental Platform Core Flow', () => {

    test('Complete Flow: Register -> Publish -> Rent -> Pay -> Credentials', async ({ page }) => {
        // Listen to browser console logs
        page.on('console', msg => console.log('PAGE LOG:', msg.text()));

        // 1. Owner Register
        await page.goto('/auth/register');
        await page.getByPlaceholder('请输入账号').fill(OWNER.username);
        await page.getByPlaceholder('你在游戏里的名号').fill(OWNER.nickname);
        await page.getByPlaceholder('••••••••').first().fill(OWNER.password); // Password
        await page.getByPlaceholder('••••••••').nth(1).fill(OWNER.password); // Confirm
        await page.getByText('租号玩家').click(); // Radio button
        await page.getByRole('button', { name: '立即注册' }).click();

        // Expect redirect to login and verify toast (optional)
        await expect(page).toHaveURL(/\/auth\/login/);

        // 2. Owner Login
        await page.getByPlaceholder('请输入账号').fill(OWNER.username);
        await page.getByPlaceholder('••••••••').fill(OWNER.password);
        await page.getByRole('button', { name: '登 录' }).click();

        // Expect dashboard
        await expect(page).toHaveURL('/');
        await page.waitForTimeout(1000); // Ensure auth state persistence

        const storage = await page.evaluate(() => localStorage.getItem('auth-storage'));
        console.log('DEBUG LocalStorage:', storage);

        // 3. Owner Publish Account
        // Click "我要出租" in Navbar
        await page.getByRole('link', { name: '我要出租' }).click();
        await expect(page).toHaveURL(/\/owner/);

        // Click "发布新账号" on dashboard
        await page.getByRole('link', { name: '发布新账号' }).click();
        await expect(page).toHaveURL(/\/owner\/publish/);

        await page.locator('select').selectOption({ label: '王者荣耀' });
        await page.getByPlaceholder('例如：无敌战神').fill('荣耀王者100星'); // Correct placeholder from actual Page code
        await page.getByPlaceholder('一句话描述').fill(`Autotest Account ${SUFFIX}`);
        await page.getByPlaceholder('详细介绍').fill('High quality account for automated testing.');
        await page.locator('input[name="hourlyPrice"]').fill('1.5');
        await page.locator('input[name="deposit"]').fill('0');

        // Credentials
        await page.locator('input[name="account"]').fill('game_acc_001');
        await page.locator('input[name="password"]').fill('game_pass_123');

        await page.getByRole('button', { name: '确认发布' }).click();

        // Expect success redirect
        await expect(page).toHaveURL(/\/owner/);
        await expect(page.getByText(`Autotest Account ${SUFFIX}`)).toBeVisible();

        // Logout Owner
        await page.goto('/profile');
        await page.getByRole('button', { name: '退出登录' }).click();
        await expect(page).toHaveURL('/auth/login');

        // ==========================================

        // 4. Renter Register
        await page.goto('/auth/register');
        await page.getByPlaceholder('请输入账号').fill(RENTER.username);
        await page.getByPlaceholder('你在游戏里的名号').fill(RENTER.nickname);
        await page.getByPlaceholder('••••••••').first().fill(RENTER.password);
        await page.getByPlaceholder('••••••••').nth(1).fill(RENTER.password);
        await page.getByRole('button', { name: '立即注册' }).click();
        await expect(page).toHaveURL(/\/auth\/login/);

        // 5. Renter Login
        await page.getByPlaceholder('请输入账号').fill(RENTER.username);
        await page.getByPlaceholder('••••••••').fill(RENTER.password);
        await page.getByRole('button', { name: '登 录' }).click();
        await expect(page).toHaveURL('/');

        // 6. Renter Search & Rent
        await page.goto('/search');
        const searchInput = page.getByPlaceholder('搜索账号...');
        await searchInput.fill(`Autotest Account ${SUFFIX}`);
        await searchInput.press('Enter');

        // Click on the result (assumes it's the first one or locate by text)
        await page.getByText(`Autotest Account ${SUFFIX}`).click();

        // Detail Page
        await expect(page.getByText('荣耀王者100星')).toBeVisible();
        await page.getByRole('button', { name: '立即租号' }).click();

        // Payment Page
        await expect(page).toHaveURL(/\/payment\/\d+/);
        await expect(page.getByText('收银台')).toBeVisible();

        // Mock Pay
        await page.getByRole('button', { name: '模拟扫码成功' }).click();

        // Profile Page (Order List)
        await expect(page).toHaveURL(/\/profile/);
        await expect(page.getByText('我的租号订单')).toBeVisible();
        await expect(page.getByText(`Autotest Account ${SUFFIX}`)).toBeVisible(); // Order item

        // 7. Get Credentials
        // The button might say "上号器"
        await page.getByRole('button', { name: '上号器' }).first().click();

        // Modal should appear
        await expect(page.getByText('账号凭证')).toBeVisible();

        // Click "获取密码" inside modal
        await page.getByRole('button', { name: '获取密码' }).click();

        // Check if password and account are visible
        // Wait for async fetch
        await expect(page.getByText('game_acc_001')).toBeVisible();
        await expect(page.getByText('game_pass_123')).toBeVisible();
    });
});
