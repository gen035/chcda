import { useTranslations } from 'next-intl';

import ContactForm from '@/components/contact';
import type { HomePage, Settings } from '@/lib/content';

interface ContactProps {
  entryId: string;
  contact: HomePage['contact'];
  settings: Settings;
}

export default function Contact({ entryId, contact, settings }: ContactProps) {
  const t = useTranslations('contactForm');

  return (
    <section className="section section--sky" id="contact" data-ccid={entryId}>
      <div className="container split">
        <div className="split__narrow">
          <h2 id="contact-heading">{contact.heading}</h2>
          <p>{contact.intro}</p>
          <p><a className="email" href={`mailto:${settings.email}`}>{settings.email}</a></p>
          <p>
            {t.rich('news', {
              link: (chunks) => <a className="text-link" href={settings.facebookUrl}>{chunks}</a>,
            })}
          </p>
        </div>
        <ContactForm email={settings.email} labelledBy="contact-heading" />
      </div>
    </section>
  );
}
