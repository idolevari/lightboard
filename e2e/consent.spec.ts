import {expect, test as base} from '@playwright/test';
import {BYPASS_HEADER} from './env';

// Plain Playwright test: the shared fixture in ./support declines the banner.
const test = base.extend({
  context: async ({context, baseURL}, use) => {
    const token = process.env.OXYGEN_AUTH_BYPASS_TOKEN;
    if (token && baseURL) {
      const origin = new URL(baseURL).origin;
      await context.route(
        (url) => url.origin === origin,
        (route) =>
          route.continue({
            headers: {...route.request().headers(), [BYPASS_HEADER]: token},
          }),
      );
    }
    await use(context);
  },
});

/**
 * The cookie banner must open on its own (Shopify Admin → Customer privacy →
 * Cookie banner covers all regions), and Meta must stay out until the visitor
 * accepts. Meta's script is never really loaded from tests.
 */
test('the cookie banner opens and Meta waits for consent', async ({page}) => {
  let metaRequests = 0;
  await page.route(/connect\.facebook\.net|facebook\.com\/tr/, (route) => {
    metaRequests += 1;
    return route.abort();
  });
  await page.goto('/');
  const banner = page.locator('#shopify-pc__banner');
  await expect(banner).toBeVisible({timeout: 20_000});
  expect(metaRequests).toBe(0);

  await banner.getByRole('button', {name: /דחי|סירוב/}).click();
  await expect(banner).toBeHidden();
  expect(metaRequests).toBe(0);
});
