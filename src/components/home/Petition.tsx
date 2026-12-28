import ReactMarkdown from 'react-markdown';

import type { Petition as PetitionData } from '@/lib/content';
import ButtonLink from '../ButtonLink';

export default function Petition({ petition }: { petition: PetitionData }) {
  return (
    <section className="section petition" id="petition" data-ccid={petition.id}>
      <div className="container split">
        <div className="split__narrow">
          <h2 className="petition__title">{petition.heading}</h2>
          <div className="actions">
            {petition.buttons.map((button) => (
              <ButtonLink className="button button--white" button={button} key={button.id} />
            ))}
          </div>
        </div>
        <div className="split__wide petition__text">
          <ReactMarkdown>{petition.body}</ReactMarkdown>
        </div>
      </div>
    </section>
  );
}
