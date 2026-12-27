import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const BASE = process.env.BOX_BASE_URL ?? 'http://localhost:3001'

test.describe('Centro de ayuda y Preguntas frecuentes (F10)', () => {
  test('es accesible sin iniciar sesión y no redirige a /login', async ({ browser }) => {
    const context = await browser.newContext({
      baseURL: BASE,
      storageState: { cookies: [], origins: [] },
      viewport: { width: 1280, height: 800 },
    })
    const page = await context.newPage()
    try {
      await page.goto('/ayuda')

      await expect(page).toHaveURL(new URL('/ayuda', BASE).href)
      await expect(page.getByRole('heading', { name: 'Centro de ayuda' })).toBeVisible()
      await expect(page.getByRole('link', { name: 'Ingresar' })).toBeVisible()

      await page.getByRole('tab', { name: 'Preguntas frecuentes' }).click()
      const search = page.getByRole('searchbox', { name: 'Buscar en preguntas frecuentes' })
      await search.fill('promocion')

      const question = page.getByRole('button', {
        name: /¿Qué necesito completar para cargar una promoción en un plan\?/,
      })
      await expect(question).toBeVisible()
      await question.click()
      await expect(question).toHaveAttribute('aria-expanded', 'true')

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze()
      const serious = results.violations.filter(
        (violation) => violation.impact === 'critical' || violation.impact === 'serious',
      )
      expect(
        serious.map((violation) => `${violation.id}: ${violation.help}`),
      ).toEqual([])
    } finally {
      await context.close()
    }
  })

  test('muestra Volver al portal cuando hay sesión activa y enlaza desde /login', async ({
    browser,
    page,
  }) => {
    await page.goto('/ayuda?seccion=faq')
    await expect(page.getByRole('tab', { name: 'Preguntas frecuentes' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(page.getByRole('link', { name: 'Volver al portal' })).toBeVisible()

    const anonContext = await browser.newContext({
      baseURL: BASE,
      storageState: { cookies: [], origins: [] },
    })
    const anonPage = await anonContext.newPage()
    try {
      await anonPage.goto('/login')
      await anonPage.getByRole('link', { name: '¿Necesitás ayuda para ingresar?' }).click()
      await expect(anonPage).toHaveURL(new URL('/ayuda?seccion=acceso', BASE).href)
    } finally {
      await anonContext.close()
    }
  })
})
