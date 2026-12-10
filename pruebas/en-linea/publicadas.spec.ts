import { expect, test } from '@playwright/test';
import { EN_LINEA } from '../apoyo/entorno';

test.describe('Aplicaciones publicadas responden', () => {
  test('VisagShop está en pie y muestra su catálogo', async ({ page, request }) => {
    const estado = await request.get(`${EN_LINEA.tienda}/health`, { timeout: 180_000 });
    expect(estado.status()).toBe(200);
    expect(await estado.json()).toEqual({ status: 'ok' });

    await page.goto(`${EN_LINEA.tienda}/products`);
    await expect(page).toHaveTitle(/VisagShop/);
    expect(await page.locator('a[href^="/products/p"]').count()).toBeGreaterThan(0);
  });

  test('VisagCompras está en pie, publica su documentación y protege sus datos', async ({ page, request }) => {
    const estado = await request.get(`${EN_LINEA.compras}/api/estado`, { timeout: 180_000 });
    expect(estado.status()).toBe(200);
    expect(await estado.json()).toEqual({ estado: 'ok' });

    const sinToken = await request.get(`${EN_LINEA.compras}/api/productos`);
    expect(sinToken.status()).toBe(401);

    await page.goto(`${EN_LINEA.compras}/docs/`);
    await expect(page).toHaveTitle('VisagCompras · API');
  });

  test('el portafolio carga y enlaza las aplicaciones publicadas', async ({ page }) => {
    await page.goto(EN_LINEA.portafolio);
    await expect(page).toHaveTitle(/Stiven Triana/);
    for (const aplicacion of [EN_LINEA.tienda, EN_LINEA.inventario, EN_LINEA.unigest, EN_LINEA.compras]) {
      await expect(page.locator(`a[href^="${aplicacion}"]`).first()).toBeAttached();
    }
  });
});
