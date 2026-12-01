import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('CRUDEFLOW 3.0 — Project Ocean Command E2E', () => {
  test('renders command centre, navigates all workspaces, and captures screenshots', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(String(err));
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByText('CRUDEFLOW')).toBeVisible();
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'docs/screenshots/v3/01-global-overview.png' });

    const nav = page.getByRole('complementary', { name: 'Workspace navigation' });

    // Fleet Intelligence + 3D Vessel Digital Twin
    await nav.getByRole('button', { name: 'Fleet Intelligence' }).click();
    await expect(page.getByText('Fleet Intelligence & Anomaly Detection')).toBeVisible();
    await page.screenshot({ path: 'docs/screenshots/v3/02-fleet-intelligence.png' });

    await page.getByTitle('Open 3D Vessel Digital Twin').first().click();
    await expect(page.getByText(/Representative procedural 3D tanker asset/i)).toBeVisible();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'docs/screenshots/v3/07-vessel-inspection.png' });
    await page.getByRole('button', { name: 'Close 3D inspection' }).click();

    // Chokepoint Intelligence
    await nav.getByRole('button', { name: 'Chokepoint Intelligence' }).click();
    await expect(page.getByText('Chokepoint Intelligence').first()).toBeVisible();
    await page.screenshot({ path: 'docs/screenshots/v3/03-chokepoint-intelligence.png' });

    // Energy Markets
    await nav.getByRole('button', { name: 'Energy Markets' }).click();
    await expect(page.getByText('Energy Markets Terminal')).toBeVisible();
    await page.screenshot({ path: 'docs/screenshots/v3/04-energy-markets.png' });

    // Global Risk
    await nav.getByRole('button', { name: 'Global Risk' }).click();
    await expect(page.getByText('Global Supply Disruption Risk Intelligence')).toBeVisible();
    await page.screenshot({ path: 'docs/screenshots/v3/05-risk-intelligence.png' });

    // Intelligence Centre
    await nav.getByRole('button', { name: 'Intelligence Centre' }).click();
    await expect(page.getByText('Intelligence Centre').first()).toBeVisible();
    await page.screenshot({ path: 'docs/screenshots/v3/08-intelligence-centre.png' });

    // Crisis Simulation
    await nav.getByRole('button', { name: 'Crisis Simulation' }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'docs/screenshots/v3/06-crisis-simulation.png' });

    // Command Palette (Ctrl+K)
    await page.keyboard.press('Control+k');
    await expect(page.getByPlaceholder(/Search vessels/i)).toBeVisible();
    await page.keyboard.press('Escape');

    // Mobile view
    await page.setViewportSize({ width: 390, height: 844 });
    await nav.getByRole('button', { name: 'Global Overview' }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'docs/screenshots/v3/09-mobile-view.png' });

    // Accessibility audit
    await page.setViewportSize({ width: 1440, height: 900 });
    const axeResults = await new AxeBuilder({ page })
      .disableRules(['color-contrast'])
      .analyze();
    expect(axeResults.violations.filter((v) => v.impact === 'critical')).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
