import { useTranslations } from 'next-intl';

import ButtonLink from '@/components/ButtonLink';
import ContactForm from '@/components/contact';
import type { HomePage, Settings } from '@/lib/content';

interface ContactProps {
  contact: HomePage['contact'];
  settings: Settings;
}

export default function Contact({ contact, settings }: ContactProps) {
  const t = useTranslations('contactForm');
  const { email, facebookLink } = settings;

  return (
    <section className="section contact" id="contact" data-ccid={contact.id}>
      <div className="container split">
        <div className="split__narrow">
          <h2 className="section__title" id="contact-heading">{contact.heading}</h2>
          <p>{contact.intro}</p>
          <p><a className="contact__email" href={`mailto:${email}`}>{email}</a></p>
          {facebookLink && (
            <p>
              {t.rich('news', {
                link: (chunks) => <ButtonLink className="text-link" button={facebookLink}>{chunks}</ButtonLink>,
              })}
            </p>
          )}
        </div>
        <ContactForm email={email} labelledBy="contact-heading" />
      </div>
    </section>
  );
}
