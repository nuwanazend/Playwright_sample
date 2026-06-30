import { test, expect } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { loadProductsFromCsv, toProductPayload } from '../utils/product-data';

const products = loadProductsFromCsv();

test.describe('Products API — Shared', () => {
  test.beforeEach(async () => {
    await allure.epic('Products API');
    await allure.feature('CRUD Operations');
  });

  test('TC-01: list products returns 200', async ({ request }) => {
    await allure.story('List all products');
    await allure.severity('critical');

    const response = await request.get('records');
    const body = await response.json();

    await allure.attachment('Response', JSON.stringify(body, null, 2), 'application/json');

    expect(response.status()).toBe(200);
    expect(body).toHaveProperty('data');
  });
});

for (const product of products) {
  const productPayload = toProductPayload(product);

  test.describe.serial(`Products API CRUD — ${product.name}`, () => {
    let productId: string;

    test.beforeEach(async () => {
      await allure.epic('Products API');
      await allure.feature('CRUD Operations');
      await allure.parameter('product', product.name);
    });

    test('TC-02: create product returns 201 with matching fields', async ({ request }) => {
      await allure.story('Create product');
      await allure.severity('critical');

      const response = await request.post('records', { data: productPayload });
      const body = await response.json();

      await allure.attachment('CSV row', JSON.stringify(product, null, 2), 'application/json');
      await allure.attachment('Request', JSON.stringify(productPayload, null, 2), 'application/json');
      await allure.attachment('Response', JSON.stringify(body, null, 2), 'application/json');

      expect(response.status()).toBe(201);
      expect(body.data.data.name).toBe(productPayload.data.name);
      expect(body.data.data.price).toBe(productPayload.data.price);
      expect(body.data.data.category).toBe(productPayload.data.category);
      expect(body.data.data.in_stock).toBe(productPayload.data.in_stock);

      productId = body.data.id;
      expect(productId).toBeTruthy();
    });

    test('TC-03: get product by ID returns 200', async ({ request }) => {
      await allure.story('Get product by ID');
      await allure.severity('critical');

      const response = await request.get(`records/${productId}`);
      const body = await response.json();

      await allure.attachment('Response', JSON.stringify(body, null, 2), 'application/json');

      expect(response.status()).toBe(200);
      expect(body.data.id).toBe(productId);
    });

    test('TC-04: update product returns 200', async ({ request }) => {
      await allure.story('Update product');
      await allure.severity('normal');

      const updatedPayload = {
        data: { ...productPayload.data, price: productPayload.data.price + 1 },
      };

      const response = await request.put(`records/${productId}`, { data: updatedPayload });
      const body = await response.json();

      await allure.attachment('Response', JSON.stringify(body, null, 2), 'application/json');

      expect(response.status()).toBe(200);
    });

    test('TC-05: delete product returns 204', async ({ request }) => {
      await allure.story('Delete product');
      await allure.severity('critical');

      const response = await request.delete(`records/${productId}`);
      expect(response.status()).toBe(204);
    });

    test('TC-06: get deleted product returns 404', async ({ request }) => {
      await allure.story('Verify deletion');
      await allure.severity('normal');

      const response = await request.get(`records/${productId}`);
      expect(response.status()).toBe(404);
    });
  });
}

test.describe('Products API — Negative Tests', () => {
  test('TC-07: get non-existent ID returns 404', async ({ request }) => {
    await allure.story('Invalid record ID');
    await allure.severity('normal');

    const response = await request.get('records/00000000-0000-0000-0000-000000000000');
    expect(response.status()).toBe(404);
  });
});
