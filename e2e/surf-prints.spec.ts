import {
  CHECKOUT_URL_RE,
  expect,
  fill,
  he,
  test,
  waitForHydration,
} from './support';

const PATH = '/products/surf-prints';
const t = he.prints;
const values = he.product.optionValues;

test('pick 3 pictures, white frame, and reach checkout', async ({page}) => {
  await page.goto(PATH);
  await waitForHydration(page);
  const quantity = page.getByRole('radiogroup', {name: t.howMany});
  const buy = page.locator('.product-buy');
  const addToCart = buy.getByRole('button', {
    name: new RegExp(he.product.addToCart),
  });

  await test.step('opens on the full set, ready to buy', async () => {
    await expect(
      quantity.getByRole('radio', {name: values['6 pictures']}),
    ).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('.prints-frame img')).toHaveCount(6);
    await expect(page.locator('.prints-pick')).toHaveCount(0);
    await expect(addToCart).toBeEnabled();
  });

  await test.step('3 pictures must be picked first', async () => {
    await quantity.getByRole('radio', {name: values['3 pictures']}).click();
    await expect(page.locator('.product-head')).toContainText('169');
    await expect(page.locator('.prints-frame.is-empty')).toHaveCount(3);
    await expect(addToCart).toHaveCount(0);

    const picker = page.getByRole('group', {name: fill(t.pick, {n: 3})});
    for (const name of ['ואן', 'ים', 'גולש']) {
      await picker.getByRole('checkbox', {name, exact: true}).click();
    }
    await expect(page.locator('.prints-frame.is-empty')).toHaveCount(0);
    await expect(addToCart).toBeEnabled();
  });

  await test.step('changing the frame keeps the picks', async () => {
    await page.getByRole('radio', {name: values.White}).click();
    await expect(page.locator('.prints-wall.is-white')).toBeVisible();
    await expect(page.locator('.prints-frame img')).toHaveCount(3);
  });

  await test.step('the cart names the pictures', async () => {
    await addToCart.click();
    const drawer = page.getByRole('dialog', {name: he.aside.cart});
    const line = drawer
      .getByRole('list', {name: he.cart.lineItems})
      .locator(':scope > li')
      .first();
    await expect(line).toContainText(he.product.names['surf-prints']);
    await expect(line).toContainText('ואן, ים, גולש');
    await expect(line.locator('.prints-wall.is-white img')).toHaveCount(3);
    await expect(line).toContainText('169');

    await drawer.getByRole('checkbox').check();
    const checkout = drawer.getByRole('link', {
      name: new RegExp(he.cart.checkout),
    });
    await expect(checkout).toHaveAttribute('href', CHECKOUT_URL_RE);
    // Never let the real checkout load: capture the navigation and abort it.
    await page.route(CHECKOUT_URL_RE, (route) => route.abort());
    await Promise.all([
      page.waitForRequest(
        (r) => r.isNavigationRequest() && CHECKOUT_URL_RE.test(r.url()),
      ),
      checkout.click(),
    ]);
  });
});

test('one picture works like radio buttons', async ({page}) => {
  await page.goto(`${PATH}?utm_source=instagram`);
  await waitForHydration(page);
  await page.getByRole('radio', {name: values['1 picture']}).click();
  await expect(page.locator('.product-head')).toContainText('89');
  const picker = page.getByRole('radiogroup', {name: t.pickOne});
  await picker.getByRole('radio', {name: 'דקלים'}).click();
  await picker.getByRole('radio', {name: 'ואן'}).click();
  await expect(picker.locator('[aria-checked="true"]')).toHaveCount(1);
  await expect(page.locator('.prints-frame img')).toHaveCount(1);
});

test('the shop and homepage link to the prints with a "from" price', async ({
  page,
}) => {
  await page.goto('/collections/all');
  const card = page.locator(`a[href="${PATH}"]`, {
    has: page.getByRole('heading', {name: he.product.names['surf-prints']}),
  });
  await expect(card).toContainText('החל מ־');
  await expect(card).toContainText('89');

  await page.goto('/');
  const block = page.locator('section#featured-prints');
  await expect(
    block.getByRole('link', {name: he.featured.prints.cta}),
  ).toHaveAttribute('href', PATH);
});
