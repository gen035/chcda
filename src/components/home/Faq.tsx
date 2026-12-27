import ReactMarkdown from 'react-markdown';

import type { HomePage } from '@/lib/content';

export default function Faq({ faq }: { faq: HomePage['faq'] }) {
  return (
    <section className="section" id="faq">
      <div className="container split">
        <h2 className="split__narrow">{faq.heading}</h2>
        <div className="split__wide faq">
          {faq.items.map((item) => (
            <details key={item.id} open={item.openByDefault}>
              <summary>{item.question}</summary>
              <ReactMarkdown>{item.answer}</ReactMarkdown>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
