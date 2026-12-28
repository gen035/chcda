import ReactMarkdown from 'react-markdown';

import type { HomePage } from '@/lib/content';

export default function Faq({ faq }: { faq: HomePage['faq'] }) {
  // Every question can be unpublished.
  if (!faq.items.length) return null;

  return (
    <section className="section" id="faq" data-ccid={faq.id}>
      <div className="container split">
        <h2 className="split__narrow">{faq.heading}</h2>
        <div className="split__wide faq">
          {faq.items.map((item) => (
            <details className="faq__item" key={item.id} open={item.openByDefault} data-ccid={item.id}>
              <summary className="faq__question">{item.question}</summary>
              <ReactMarkdown>{item.answer}</ReactMarkdown>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
