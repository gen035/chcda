'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';

type Status = 'idle' | 'sending' | 'sent' | 'error';

/**
 * The contact form. `email` is the address offered when sending is not possible; `labelledBy` is
 * the id of the heading that names the form.
 */
export default function ContactForm({ email, labelledBy }: { email: string; labelledBy: string }) {
  const t = useTranslations('contactForm');
  const [status, setStatus] = useState<Status>('idle');
  // A second submit can arrive before the next render, so the state cannot guard against it.
  const sending = useRef(false);
  const container = useRef<HTMLDivElement>(null);

  // The form is gone once sent: move focus to what is left of it. The focus target is named by the
  // heading, so that the message is read only once, by the live region.
  useEffect(() => {
    if (status === 'sent') container.current?.focus();
  }, [status]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current) return;

    const data = new FormData(event.currentTarget);
    // The hidden field is for robots, but autofill can fill it too: send nothing, and give a real
    // visitor the address to write to.
    if (data.get('honeypot')) {
      setStatus('error');
      return;
    }

    sending.current = true;
    setStatus('sending');
    try {
      // Loaded on demand: the library reads localStorage as it loads, which throws where storage
      // is blocked and would take the whole page down.
      const { default: emailjs } = await import('@emailjs/browser');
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

  const sent = status === 'sent';

  return (
    <div
      className="split__wide"
      ref={container}
      {...(sent && { role: 'group', 'aria-labelledby': labelledBy, tabIndex: -1 })}
    >
      {/* Without JavaScript, the action opens the visitor's own email program, as in the reference. */}
      {!sent && (
        <form className="contact-form" aria-labelledby={labelledBy} action={`mailto:${email}`} method="post" encType="text/plain" onSubmit={handleSubmit}>
          <div className="contact-form__pair">
            <div className="contact-form__field">
              <label className="contact-form__label" htmlFor="name">{t('name')}</label>
              <input className="contact-form__input" id="name" name="name" type="text" autoComplete="name" required />
            </div>
            <div className="contact-form__field">
              <label className="contact-form__label" htmlFor="email">{t('email')}</label>
              <input className="contact-form__input" id="email" name="email" type="email" autoComplete="email" required />
            </div>
          </div>
          <div className="contact-form__field">
            <label className="contact-form__label" htmlFor="subject">{t('subject')}</label>
            <input className="contact-form__input" id="subject" name="subject" type="text" />
          </div>
          <div className="contact-form__field">
            <label className="contact-form__label" htmlFor="message">{t('message')}</label>
            <textarea
              className="contact-form__input contact-form__input--multiline"
              id="message"
              name="message"
              rows={5}
              required
            />
          </div>
          <div hidden>
            <input type="text" name="honeypot" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="actions">
            {/* aria-disabled, not disabled: a disabled button drops the keyboard focus. */}
            <button className="button contact-form__submit" type="submit" aria-disabled={status === 'sending'}>
              {status === 'sending' ? t('sending') : t('submit')}
            </button>
            <p className="contact-form__error" role="alert">
              {status === 'error' && t('error', { email })}
            </p>
          </div>
        </form>
      )}
      {/* Always present: a live region only announces changes made after it appears. */}
      <p className={sent ? undefined : 'visually-hidden'} role="status">
        {sent ? t('success') : status === 'sending' && t('sending')}
      </p>
    </div>
  );
}
