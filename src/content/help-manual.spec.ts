import { describe, expect, it } from 'vitest'
import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  HELP_TABS,
  MANUAL_GUIDES,
  filterFaqs,
  normalizeFaqCategory,
  normalizeHelpTab,
  normalizeSearchText,
  type FaqCategoryId,
} from '@/content/help-manual'

describe('help-manual content y helpers', () => {
  it('mantiene IDs únicos en tabs, bloques del manual y preguntas frecuentes', () => {
    const tabIds = HELP_TABS.map((tab) => tab.id)
    expect(new Set(tabIds).size).toBe(tabIds.length)

    const blockIds = Object.values(MANUAL_GUIDES).flatMap((guide) =>
      guide.blocks.map((block) => block.id),
    )
    expect(new Set(blockIds).size).toBe(blockIds.length)

    const faqIds = FAQ_ITEMS.map((item) => item.id)
    expect(new Set(faqIds).size).toBe(faqIds.length)
  })

  it('cubre todas las categorías de FAQ definidas', () => {
    const categoriesWithItems = new Set<string>(FAQ_ITEMS.map((item) => item.category))
    const expected: FaqCategoryId[] = FAQ_CATEGORIES.flatMap((cat) =>
      cat.id === 'todas' ? [] : [cat.id],
    )
    for (const category of expected) {
      expect(categoriesWithItems.has(category)).toBe(true)
    }
  })

  it('normaliza secciones y categorías con fallback defensivo', () => {
    expect(normalizeHelpTab('faq')).toBe('faq')
    expect(normalizeHelpTab('atletas')).toBe('atletas')
    expect(normalizeHelpTab('invalida')).toBe('acceso')
    expect(normalizeHelpTab(null)).toBe('acceso')

    expect(normalizeFaqCategory('reservas')).toBe('reservas')
    expect(normalizeFaqCategory('cualquiera')).toBe('todas')
    expect(normalizeFaqCategory(undefined)).toBe('todas')
  })

  it('normaliza tildes y mayúsculas al buscar', () => {
    expect(normalizeSearchText('  Promoción ACTIVA  ')).toBe('promocion activa')
  })

  it('filtra preguntas frecuentes por categoría, texto sin tildes y código de error', () => {
    const byCategory = filterFaqs(FAQ_ITEMS, { category: 'reservas' })
    expect(byCategory.length).toBeGreaterThan(0)
    expect(byCategory.every((item) => item.category === 'reservas')).toBe(true)

    const byPassword = filterFaqs(FAQ_ITEMS, { query: 'contrasena' })
    expect(byPassword.length).toBeGreaterThanOrEqual(2)
    expect(byPassword.some((item) => item.id === 'faq-requisitos-contrasena')).toBe(true)

    const byErrorCode = filterFaqs(FAQ_ITEMS, { query: 'PLAN_IN_USE' })
    expect(byErrorCode).toHaveLength(1)
    expect(byErrorCode[0]?.id).toBe('faq-eliminar-plan')

    const byMobile = filterFaqs(FAQ_ITEMS, { query: 'iphone' })
    expect(byMobile.some((item) => item.id === 'faq-instalar-en-celular')).toBe(true)

    const empty = filterFaqs(FAQ_ITEMS, { query: 'termino-inexistente-xyz' })
    expect(empty).toEqual([])
  })
})
