'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import emailjs from '@emailjs/browser';
import { useTranslations } from 'next-intl';

type Status = 'idle' | 'sending' | 'sent' | 'error';

/** The contact form. `email` is the address offered when sending is not possible. */
export default function ContactForm({ email }: { email: string }) {
  const t = useTranslations('contactForm');
  const [status, setStatus] = useState<Status>('idle');
  // A second submit can arrive before the next render, so the state cannot guard against it.
  const sending = useRef(false);
  const success = useRef<HTMLParagraphElement>(null);

  // The form is gone once sent: move focus to the message that replaced it.
  useEffect(() => {
    if (status === 'sent') success.current?.focus();
  }, [status]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current) return;

    const data = new FormData(event.currentTarget);
    // Only a robot fills the hidden field: send nothing, and let it believe it succeeded.
    if (data.get('honeypot')) {
      setStatus('sent');
      return;
    }

    sending.current = true;
    setStatus('sending');
    try {
      await emailjs.send(
        process.env.NEXT_PUBLIC_EMAIL_SERVICE!,
        process.env.NEXT_PUBLIC_EMAIL_TEMPLATE!,
        {
          from_name: data.get('name'),
          subject: data.get('subject'),
          message: data.get('message'),
          from_email: data.get('email'),
        },
        process.env.NEXT_PUBLIC_EMAIL_TOKEN,
      );
      setStatus('sent');
    } catch {
      setStatus('error');
    } finally {
      sending.current = false;
    }
  };

  if (status === 'sent') {
    return (
      <p ref={success} className="split__wide" role="status" tabIndex={-1}>
        {t('success')}
      </p>
    );
  }

  // Without JavaScript, the action opens the visitor's own email program, as in the reference.
  return (
    <form className="split__wide form" action={`mailto:${email}`} method="post" encType="text/plain" onSubmit={handleSubmit}>
      <div className="form__pair">
        <div className="field">
          <label htmlFor="name">{t('name')}</label>
          <input id="name" name="name" type="text" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="email">{t('email')}</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
        </div>
      </div>
      <div className="field">
        <label htmlFor="subject">{t('subject')}</label>
        <input id="subject" name="subject" type="text" />
      </div>
      <div className="field">
        <label htmlFor="message">{t('message')}</label>
        <textarea id="message" name="message" rows={5} required />
      </div>
      <div hidden>
        <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="actions">
        {/* aria-disabled, not disabled: a disabled button drops the keyboard focus. */}
        <button className="button" type="submit" aria-disabled={status === 'sending'}>
          {status === 'sending' ? t('sending') : t('submit')}
        </button>
        <p className="form__error" role="alert">
          {status === 'error' && t('error', { email })}
        </p>
      </div>
    </form>
  );
}
