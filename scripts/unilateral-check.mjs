import { chromium } from 'playwright-core';
import path from 'node:path';

const baseUrl = 'http://127.0.0.1:8014';
const shotsDir = path.resolve('shots');
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
});
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
await context.grantPermissions(['notifications'], { origin: baseUrl });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});

const check = (condition, label) => {
  if (!condition) throw new Error(`CHECK FAILED: ${label}`);
  console.log(`OK ${label}`);
};
const shot = async (name) => {
  await page.screenshot({ path: path.join(shotsDir, name) });
  console.log(`shot ${name}`);
};

try {
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: '日历' }).waitFor();
  await page.locator('.cal-cell.is-today').click();
  await page.locator('.btn.btn--primary').filter({ hasText: '新建计划' }).first().click();
  await page.waitForURL(/\/plans\/new/);
  await page.locator('.editor-summary input').first().fill('单侧测试');
  await page.getByRole('button', { name: '添加动作' }).click();
  await page.locator('.sheet-panel .search-field input').fill('单臂');
  await page.locator('.exercise-row').filter({ hasText: '哑铃单臂划船' }).first().click();
  await page.waitForTimeout(250);

  check(
    (await page.locator('.editor-exercise__foot .chip.is-active').count()) === 1,
    'unilateral chip is active',
  );
  check(
    (await page.locator('.editor-set-head').innerText()).includes('重量/侧'),
    'plan editor shows per-side labels',
  );
  check(
    (await page.locator('.editor-unilateral-hint').innerText()).includes('两侧都完成'),
    'plan editor unilateral hint',
  );

  await page.getByRole('button', { name: '统一设置', exact: true }).click();
  const planInputs = page.locator('.sheet-panel .input-with-suffix input');
  await planInputs.nth(0).fill('12');
  await planInputs.nth(1).fill('10');
  await planInputs.nth(2).fill('60');
  await page.getByRole('button', { name: '应用到全部组' }).click();
  await page.waitForTimeout(250);
  await shot('u01-plan-unilateral.png');
  await page.getByRole('button', { name: '保存计划' }).click();
  await page.waitForURL(/\/confirm\/plan\//);
  await page.waitForTimeout(300);

  check(
    (await page.locator('.confirm-exercise__title .tag--accent').innerText()) === '单侧',
    'confirm page shows unilateral tag',
  );
  check(
    (await page.locator('.confirm-unilateral-hint').innerText()).includes('单侧动作'),
    'confirm page unilateral hint',
  );
  await shot('u02-confirm-unilateral.png');
  await page.getByRole('button', { name: '保存并开始训练' }).click();
  await page.waitForURL(/\/session\//, { timeout: 15000 });
  await page.waitForTimeout(350);
  check(
    (await page.locator('.todo-target').innerText()).includes('每侧'),
    'workout target shows per side',
  );
  await page.locator('.workout-todo').first().click();
  await page.waitForTimeout(300);
  check(
    (await page.locator('.interaction-hint').innerText()).includes('单侧动作'),
    'exercise page unilateral hint',
  );
  check(
    (await page.locator('.set-row').first().innerText()).includes('左'),
    'set row shows left/right',
  );
  await page.locator('.set-check').first().click();
  await page.waitForTimeout(600);
  const completedRowText = (await page.locator('.set-row').first().innerText()).replace(
    /\s+/g,
    '',
  );
  check(
    completedRowText.includes('左10') && completedRowText.includes('右10'),
    'quick complete records both sides',
  );
  await shot('u03-exercise-unilateral.png');

  await page.locator('.set-row').nth(1).locator('.set-main').click();
  await page.waitForTimeout(300);
  await page.locator('.sheet-panel').getByRole('button', { name: '未完成' }).click();
  const editInputs = page.locator('.sheet-panel .input-with-suffix input');
  await editInputs.nth(1).fill('10');
  await editInputs.nth(2).fill('8');
  await page.locator('.sheet-panel textarea').fill('右侧最后两次没完成。');
  await shot('u04-set-editor-unilateral.png');
  await page.getByRole('button', { name: '保存本组' }).click();
  await page.waitForTimeout(350);
  const partialRowText = (await page.locator('.set-row').nth(1).innerText()).replace(
    /\s+/g,
    '',
  );
  check(partialRowText.includes('左10'), 'partial set shows left/right actual reps');

  await page.locator('.page-header__back').click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: '结束', exact: true }).click();
  await page.getByRole('button', { name: '确认结束' }).click();
  await page.waitForURL(/\/day\//);
  await page.waitForTimeout(400);
  check(
    (await page.locator('.record-exercise__line').first().innerText()).includes('10/10'),
    'record summary shows left/right reps',
  );
  check(
    (await page.locator('.record-exercise__name .tag--accent').innerText()) === '单侧',
    'record shows unilateral tag',
  );
  await shot('u05-record-unilateral.png');

  console.log('errors:', errors.length ? errors : 'none');
  if (errors.length) process.exitCode = 1;
} catch (error) {
  console.error('UNILATERAL CHECK FAILED:', error);
  await page.screenshot({ path: path.join(shotsDir, 'unilateral-failure.png') }).catch(() => {});
  console.log('errors:', errors.length ? errors : 'none');
  process.exitCode = 1;
} finally {
  await browser.close();
}
