import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { LoginLayout, PreviewAccounts } from '../components/LoginLayout'
import { Button, Field } from '../components/ui'
import { useAuth } from '../contexts/AuthContext'
import { SHOW_PREVIEW_LOGINS } from '../lib/preview'
import { PREVIEW_PASSWORD, crmService } from '../services/crmService'
import type { User } from '../types'

const schema = z.object({ email: z.email('Enter a valid Kennix email'), password: z.string().min(1, 'Password is required') })
type FormData = z.infer<typeof schema>

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [accounts, setAccounts] = useState<User[]>([])
  useEffect(() => {
    let active = true
    void crmService.listUsers().then(users => { if (active) setAccounts(users) })
    return () => { active = false }
  }, [])
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: SHOW_PREVIEW_LOGINS ? { email: 'priya.singh@kennix.in', password: PREVIEW_PASSWORD } : { email: '', password: '' } })
  if (user) return <Navigate to="/home" replace/>
  const submit = async (data: FormData) => {
    setError('')
    const ok = await login(data.email, data.password)
    if (!ok) { setError(SHOW_PREVIEW_LOGINS ? 'Email or password is incorrect. Use one of the preview accounts below.' : 'Email or password is incorrect.'); return }
    navigate('/home')
  }
  return <LoginLayout portal="Telesales / CRM" title="Welcome back" subtitle="Sign in to your Kennix telesales workspace.">
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <Field label="Work email" error={errors.email?.message} required><input autoComplete="username" {...register('email')}/></Field>
      <Field label="Password" error={errors.password?.message} required><div className="relative"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" className="pr-11" {...register('password')}/><button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></Field>
      {error && <div role="alert" className="login-error">{error}</div>}
      <Button className="login-submit" disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : <>Sign in <ArrowRight size={16}/></>}</Button>
    </form>
    {SHOW_PREVIEW_LOGINS && <PreviewAccounts
      accounts={accounts.map(account => ({ key: account.id, name: account.name, detail: account.title, choose: () => { setValue('email', account.email); setValue('password', PREVIEW_PASSWORD); setError('') } }))}
      hint={<>Common password: <strong>{PREVIEW_PASSWORD}</strong></>}
    />}
  </LoginLayout>
}
