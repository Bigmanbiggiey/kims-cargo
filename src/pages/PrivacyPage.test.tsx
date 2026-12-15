import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { pages } from '../seo/pages'
import { renderAt } from '../test/render'

describe('privacy notice (draft)', () => {
  it('says it is a draft until the wording is approved', async () => {
    renderAt('/en/privacy')
    expect(await screen.findByRole('heading', { level: 1, name: 'Privacy notice' })).toBeVisible()
    expect(screen.getByRole('note')).toHaveTextContent('Draft wording, awaiting approval')
  })

  it('covers what is collected, why, who handles it, how long and the visitor rights', async () => {
    renderAt('/en/privacy')
    await screen.findByRole('heading', { level: 1 })
    for (const name of ['What we collect', 'Why we use it', 'Services that handle it for us', 'How long we keep it', 'Your rights']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeVisible()
    }
    expect(screen.getByText(/until you ask us to delete it/)).toBeVisible()
  })

  it('is linked from the footer and the quote form', async () => {
    renderAt('/en/quote')
    await screen.findByRole('heading', { level: 1 })
    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByRole('link', { name: 'Privacy notice' })).toHaveAttribute('href', '/en/privacy')
    expect(screen.getByRole('link', { name: 'Read our privacy notice' })).toHaveAttribute('href', '/en/privacy')
  })
})

describe('page table', () => {
  it.each(pages.map((p) => p.path))('%s is a real route, not the not-found page', async (path) => {
    renderAt(`/en${path === '/' ? '' : path}`)
    const h1 = await screen.findByRole('heading', { level: 1 })
    expect(h1).not.toHaveTextContent("We can't find that page")
  })
})
