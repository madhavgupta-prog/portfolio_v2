import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(2, 'Please enter your name (at least 2 characters).'),
  email: z.string().email('Please enter a valid email address.'),
  message: z.string().min(10, 'Message should be at least 10 characters.'),
})

type FormData = z.infer<typeof schema>

/**
 * Contact form — React Hook Form + Zod, inline errors, full state machine
 * (idle → submitting → success | error). The submit handler is a STUB:
 * TRD §2 lists Formspree / EmailJS / serverless as options but none is
 * confirmed yet — the payload is logged and success is simulated. Flagged as
 * an open question in PROGRESS.md; wiring a real service is a drop-in here.
 */
export function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    // onChange: inline errors appear as the user types/clears fields, and the
    // submit button enables the moment the whole form becomes valid.
    mode: 'onChange',
  })

  const onSubmit = async (_data: FormData) => {
    setStatus('submitting')
    try {
      // STUB — replace with the real backend call once the service is chosen.
      await new Promise((r) => setTimeout(r, 900))
      console.log('[contact] payload (stub, not sent anywhere):', _data)
      setStatus('success')
      reset()
    } catch {
      setStatus('error')
    }
  }

  const inputCls = (hasError: boolean) =>
    `w-full rounded-xl border px-4 py-3 font-body text-sm placeholder:text-[color:var(--ct-text-muted,var(--color-text-muted))]/60 transition-colors focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-brand-green/50 ${hasError ? 'border-red-400/60' : 'focus:border-brand-green/50'
    }`

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
      style={{ color: 'var(--ct-text, var(--color-text))' }}
      aria-describedby="contact-status"
    >
      <div>
        <label htmlFor="cf-name" className="mb-1.5 block font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--ct-text-muted, var(--color-text-muted))' }}>
          Name
        </label>
        <input
          id="cf-name"
          type="text"
          autoComplete="name"
          {...register('name')}
          className={inputCls(!!errors.name)}
          aria-invalid={!!errors.name}
          style={{ backgroundColor: 'var(--ct-bg, var(--color-bg))', borderColor: 'var(--ct-line, var(--color-line))', color: 'var(--ct-text, var(--color-text))' }}
        />
        {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
      </div>

      <div>
        <label htmlFor="cf-email" className="mb-1.5 block font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--ct-text-muted, var(--color-text-muted))' }}>
          Email
        </label>
        <input
          id="cf-email"
          type="email"
          autoComplete="email"
          {...register('email')}
          className={inputCls(!!errors.email)}
          aria-invalid={!!errors.email}
          style={{ backgroundColor: 'var(--ct-bg, var(--color-bg))', borderColor: 'var(--ct-line, var(--color-line))', color: 'var(--ct-text, var(--color-text))' }}
        />
        {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
      </div>

      <div>
        <label htmlFor="cf-message" className="mb-1.5 block font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--ct-text-muted, var(--color-text-muted))' }}>
          Message
        </label>
        <textarea
          id="cf-message"
          rows={5}
          {...register('message')}
          className={`${inputCls(!!errors.message)} resize-y`}
          aria-invalid={!!errors.message}
          style={{ backgroundColor: 'var(--ct-bg, var(--color-bg))', borderColor: 'var(--ct-line, var(--color-line))', color: 'var(--ct-text, var(--color-text))' }}
        />
        {errors.message && <p className="mt-1 text-xs text-red-400">{errors.message.message}</p>}
      </div>

      <button
        type="submit"
        disabled={status === 'submitting' || !isValid}
        className="inline-flex items-center justify-center gap-2 rounded-pill bg-brand-green px-6 py-3 font-body text-sm font-medium text-bg transition-colors duration-300 hover:bg-brand-teal disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === 'submitting' ? (
          <>
            <span
              aria-hidden
              className="h-4 w-4 animate-spin rounded-full border-2 border-bg/40 border-t-bg"
            />
            Sending…
          </>
        ) : (
          'Send message'
        )}
      </button>

      <p id="contact-status" role="status" aria-live="polite" className="min-h-5 text-sm">
        {status === 'success' && (
          <span className="font-medium" style={{ color: 'var(--ct-text, var(--color-text))' }}>
            ✓ Message sent — thank you! I’ll get back to you soon.
          </span>
        )}
        {status === 'error' && (
          <span className="text-red-400">
            Something went wrong — please try again.
          </span>
        )}
      </p>
    </form>
  )
}
