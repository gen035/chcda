import { useTranslations } from 'next-intl';

import ContactForm from '@/components/contact';
import ExternalLink from '@/components/ExternalLink';
import type { HomePage, Settings } from '@/lib/content';

interface ContactProps {
  contact: HomePage['contact'];
  settings: Settings;
}

export default function Contact({ contact, settings }: ContactProps) {
  const t = useTranslations('contactForm');

  return (
    <section className="section contact" id="contact" data-ccid={contact.id}>
      <div className="container split">
        <div className="split__narrow">
          <h2 className="section__title" id="contact-heading">{contact.heading}</h2>
          <p>{contact.intro}</p>
          <p><a className="contact__email" href={`mailto:${settings.email}`}>{settings.email}</a></p>
          <p>
            {t.rich('news', {
              link: (chunks) => <ExternalLink className="text-link" href={settings.facebookUrl}>{chunks}</ExternalLink>,
            })}
          </p>
        </div>
        <ContactForm email={settings.email} labelledBy="contact-heading" />
      </div>
    </section>
  );
}
