import { useTranslations } from 'next-intl';
import ReactMarkdown from 'react-markdown';

import type { HomePage } from '@/lib/content';
import ExternalLink from '../ExternalLink';

interface MembersProps {
  members: HomePage['members'];
  applyUrl: string;
}

export default function Members({ members, applyUrl }: MembersProps) {
  const t = useTranslations('common');

  return (
    <section className="section members" id="members" data-ccid={members.id}>
      <div className="container">
        <div className="split">
          <h2 className="split__narrow">{members.heading}</h2>
          <div className="split__wide">
            <p className="members__lead">{members.lead}</p>
            <p>{members.body}</p>
          </div>
        </div>
        <h3 className="members__subtitle">{members.reasonsHeading}</h3>
        <ul className="members__reasons">
          {members.reasons.map((reason, index) => (
            <li className="members__reason" key={index}>
              <ReactMarkdown disallowedElements={['p']} unwrapDisallowed>{reason}</ReactMarkdown>
            </li>
          ))}
        </ul>
        <div className="actions">
          <ExternalLink className="button" href={applyUrl}>{t('apply')}</ExternalLink>
          <strong>{members.note}</strong>
        </div>
      </div>
    </section>
  );
}
