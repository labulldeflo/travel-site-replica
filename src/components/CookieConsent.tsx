import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Analytics } from '@vercel/analytics/react';
import { readConsent, saveConsent, enableAnalytics, resetConsentCache, CONSENT_OPEN_EVENT } from '@/lib/consent';

const CookieConsent = () => {
  const [consent, setConsent] = useState(readConsent);
  const [visible, setVisible] = useState(() => readConsent() === null);

  useEffect(() => {
    const open = () => setVisible(true);
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    const sync = (event: StorageEvent) => {
      if (event.key !== 'cslm_consent_v2' && event.key !== null) return;
      resetConsentCache();
      // Reload to stop any third-party scripts already running in this tab.
      window.location.reload();
    };
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CONSENT_OPEN_EVENT, open);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    if (consent === 'accepted') enableAnalytics();
  }, [consent]);

  const choose = (choice: 'accepted' | 'refused') => {
    saveConsent(choice);
    setConsent(choice);
    setVisible(false);
    if (choice === 'refused' && consent === 'accepted') window.location.reload();
  };

  return <>
    {consent === 'accepted' && <Analytics />}
    {visible && createPortal(<section aria-label="Préférences de confidentialité" style={{ position: "fixed", zIndex: 2147483647, isolation: "isolate" }} className="bottom-0 left-0 right-0 p-3 sm:p-4">
      <div className="max-w-2xl mx-auto bg-background border border-border rounded-xl shadow-lg p-4 sm:p-5">
        <p className="text-sm font-medium mb-1">Confidentialité et mesure d’audience</p>
        <p className="text-xs text-muted-foreground mb-3">
          Avec votre accord, Google Analytics et Vercel Analytics mesurent l’audience. Aucun outil de mesure facultatif n’est chargé avant votre choix. La publicité est désactivée. Vous pouvez retirer votre accord à tout moment.{' '}
          <a href="/politique-confidentialite" className="text-ocean underline">En savoir plus</a>
        </p>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="flex-1" onClick={() => choose('refused')}>Refuser</Button>
          <Button size="sm" variant="outline" className="flex-1" onClick={() => choose('accepted')}>Accepter</Button>
        </div>
      </div>
    </section>, document.body)}
  </>;
};
export default CookieConsent;
