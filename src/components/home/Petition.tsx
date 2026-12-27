import ReactMarkdown from 'react-markdown';

import type { Petition as PetitionData } from '@/lib/content';

export default function Petition({ petition }: { petition: PetitionData }) {
  return (
    <section className="section section--petition" id="petition" data-ccid={petition.id}>
      <div className="container split">
        <div className="split__narrow">
          <h2>{petition.heading}</h2>
          <a className="button button--white" href={petition.url}>{petition.button}</a>
        </div>
        <div className="split__wide">
          <ReactMarkdown>{petition.body}</ReactMarkdown>
        </div>
      </div>
    </section>
  );
}
