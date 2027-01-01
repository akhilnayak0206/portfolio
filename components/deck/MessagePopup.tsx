import styles from '@/styles/pages/DeckPage.module.scss';
import { deckFonts } from './fonts';
import MessageForm from './MessageForm';

// The tape deck's message form, with its fonts and colours, for the other pages.
export default function MessagePopup(props: { email: string; onClose: () => void }) {
  return (
    <div className={`${deckFonts} ${styles.page} ${styles.popupHost}`}>
      <MessageForm {...props} />
    </div>
  );
}
