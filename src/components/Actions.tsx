import type { LinkButton } from '@/lib/content';
import ButtonLink from './ButtonLink';

interface ActionsProps {
  buttons: LinkButton[];
  /** What follows the buttons on the same row. */
  children?: React.ReactNode;
}

/** A row of buttons from Contentful: the first is a button, the others are links. */
export default function Actions({ buttons, children }: ActionsProps) {
  return (
    <div className="actions">
      {buttons.map((button, index) => (
        <ButtonLink className={index === 0 ? 'button' : 'text-link actions__link'} button={button} key={button.id} />
      ))}
      {children}
    </div>
  );
}
