import ReactMarkdown from 'react-markdown';

import type { Petition as PetitionData } from '@/lib/content';
import ExternalLink from '../ExternalLink';

export default function Petition({ petition }: { petition: PetitionData }) {
  return (
    <section className="section petition" id="petition" data-ccid={petition.id}>
      <div className="container split">
        <div className="split__narrow">
          <h2 className="petition__title">{petition.heading}</h2>
          <ExternalLink className="button button--white" href={petition.url}>{petition.button}</ExternalLink>
        </div>
        <div className="split__wide petition__text">
          <ReactMarkdown>{petition.body}</ReactMarkdown>
        </div>
      </div>
    </section>
  );
}
