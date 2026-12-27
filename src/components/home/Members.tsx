import { useTranslations } from 'next-intl';
import ReactMarkdown from 'react-markdown';

import type { HomePage } from '@/lib/content';

interface MembersProps {
  entryId: string;
  members: HomePage['members'];
  applyUrl: string;
}

export default function Members({ entryId, members, applyUrl }: MembersProps) {
  const t = useTranslations('common');

  return (
    <section className="section section--pale" id="members" data-ccid={entryId}>
      <div className="container">
        <div className="split">
          <h2 className="split__narrow">{members.heading}</h2>
          <div className="split__wide">
            <p className="lead">{members.lead}</p>
            <p>{members.body}</p>
          </div>
        </div>
        <h3>{members.reasonsHeading}</h3>
        <ul className="reasons">
          {members.reasons.map((reason, index) => (
            <li key={index}>
              <ReactMarkdown disallowedElements={['p']} unwrapDisallowed>{reason}</ReactMarkdown>
            </li>
          ))}
        </ul>
        <div className="actions">
          <a className="button" href={applyUrl}>{t('apply')}</a>
          <strong>{members.note}</strong>
        </div>
      </div>
    </section>
  );
}
