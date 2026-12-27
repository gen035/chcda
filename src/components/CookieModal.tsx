'use client';

import { useLocale, useTranslations } from 'next-intl';

import { type Choice, readConsent, saveConsent } from '@/lib/consent';

const DIALOG_ID = 'cookie-settings';

/** Where focus goes once the banner is gone, so that it does not fall back to the start of the page. */
export function focusMain() {
  document.getElementById('main')!.focus({ preventScroll: true });
}

/** Opens the settings with the saved choice. Focus goes back to `opener` when they close. */
export function openCookieSettings(opener: HTMLElement) {
  const dialog = document.getElementById(DIALOG_ID) as HTMLDialogElement;
  const form = dialog.querySelector('form')!;
  const { analytics, personalization } = readConsent();
  (form.elements.namedItem('analytics') as HTMLInputElement).checked = analytics;
  (form.elements.namedItem('personalization') as HTMLInputElement).checked = personalization;
  dialog.addEventListener(
    'close',
    () => {
      // The banner's own button is gone once a choice is saved.
      if (opener.isConnected) opener.focus();
      else focusMain();
    },
    { once: true },
  );
  dialog.showModal();
  dialog.scrollTop = 0;
}

export default function CookieModal({ policyHref }: { policyHref: string }) {
  const t = useTranslations('consent');
  const locale = useLocale();

  const save = (button: HTMLButtonElement, choice: Choice) => {
    button.closest('dialog')!.close();
    saveConsent(choice, locale);
  };

  return (
    <dialog className="cookie-dialog" id={DIALOG_ID} aria-labelledby="cookie-settings-title">
      <div className="cookie-dialog__head">
        <h2 id="cookie-settings-title">{t('settingsTitle')}</h2>
        <button
          className="close"
          type="button"
          aria-label={t('close')}
          onClick={(event) => event.currentTarget.closest('dialog')!.close()}
        />
      </div>
      {/* A full page load on purpose: it leaves the dialog behind. */}
      <p>
        {t('settingsIntro')} <a className="text-link" href={policyHref}>{t('policyLink')}</a>
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const { elements } = event.currentTarget;
          save(event.nativeEvent.submitter as HTMLButtonElement, {
            analytics: (elements.namedItem('analytics') as HTMLInputElement).checked,
            personalization: (elements.namedItem('personalization') as HTMLInputElement).checked,
          });
        }}
      >
        <div className="cookie-option">
          <div>
            <h3>{t('essentials')}</h3>
            <p>{t('essentialsDescription')}</p>
          </div>
          <strong className="cookie-option__fixed">{t('alwaysOn')}</strong>
        </div>
        <div className="cookie-option">
          <label htmlFor="cookies-analytics">
            <b>{t('analytics')}</b> {t('analyticsDescription')}
          </label>
          <input className="switch" id="cookies-analytics" name="analytics" type="checkbox" role="switch" />
        </div>
        <div className="cookie-option">
          <label htmlFor="cookies-personalization">
            <b>{t('personalization')}</b> {t('personalizationDescription')}
          </label>
          <input className="switch" id="cookies-personalization" name="personalization" type="checkbox" role="switch" />
        </div>
        <div className="cookie-dialog__actions">
          <button className="button" type="submit">{t('save')}</button>
          <button
            className="button button--outline"
            type="button"
            onClick={(event) => save(event.currentTarget, { analytics: true, personalization: true })}
          >
            {t('acceptAll')}
          </button>
        </div>
      </form>
    </dialog>
  );
}
