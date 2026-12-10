import { act, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { AuthProvider } from '../contexts/AuthContext'
import { DataProvider } from '../contexts/DataContext'
import { ToastProvider } from '../contexts/ToastContext'

const PAGES = ['/home', '/queue', '/leads', '/leads/KX-2026-000241', '/leads/KX-2026-000275', '/qualification', '/follow-ups', '/team', '/reports', '/settings/profile']

function renderAt(path: string) {
  render(<StrictMode><MemoryRouter initialEntries={[path]}><AuthProvider><DataProvider><ToastProvider><App/></ToastProvider></DataProvider></AuthProvider></MemoryRouter></StrictMode>)
}

/** Every page renders in StrictMode without a React warning (such as a state update before mount). */
describe('pages render without console errors', () => {
  afterEach(() => { vi.restoreAllMocks(); localStorage.clear() })

  it('signed out, on the login page', async () => {
    const errors = vi.spyOn(console, 'error')
    renderAt('/login')
    expect(await screen.findByRole('button', { name: /sign in/i })).toBeInTheDocument()
    for (const name of ['Priya Singh', 'Kavya Sethi']) expect(screen.queryByText(name)).not.toBeInTheDocument()
    expect(screen.queryByText(/Preview accounts|Preview@123/)).not.toBeInTheDocument()
    expect(screen.getByLabelText(/Work email/)).toHaveValue('')
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 300)) })
    expect(errors.mock.calls.map(call => String(call[0]).slice(0, 160))).toEqual([])
  })

  it.each(PAGES)('signed in as the Team Lead, on %s', async path => {
    localStorage.setItem('kennix.crm.auth.v1', JSON.stringify({ id: 'usr-kavya' }))
    const errors = vi.spyOn(console, 'error')
    renderAt(path)
    expect((await screen.findAllByText('Kavya Sethi', {}, { timeout: 10000 })).length).toBeGreaterThan(0)
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 300)) })
    expect(errors.mock.calls.map(call => String(call[0]).slice(0, 160))).toEqual([])
  })
})
