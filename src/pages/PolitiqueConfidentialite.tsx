import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { openConsentPreferences } from "@/lib/consent";

const PolitiqueConfidentialite = () => {
  return (
    <>
      <SEO
        title="Politique de confidentialité"
        description="Politique de confidentialité du site Cap sur le Monde : collecte de données, cookies et droits des utilisateurs."
        url="/politique-confidentialite"
        hideH1={true}
        breadcrumbs={[
          { name: "Accueil", url: "/" },
          { name: "Politique de confidentialité", url: "/politique-confidentialite" },
        ]}
      />
      <div className="min-h-screen">
        <Header />
        <main className="pt-24 pb-16">
          <h1 className="container mx-auto px-4 text-3xl font-elegant font-bold mb-6">Politique de confidentialité</h1>
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto prose prose-sm">
              <h2 className="text-2xl font-elegant font-bold text-foreground mb-6">Collecte des données</h2>
              <p>
                Le site Cap sur le Monde ne collecte aucune donnée personnelle de manière directe, sauf si vous nous contactez
                par email (auquel cas nous conservons votre adresse email uniquement pour répondre à votre message).
              </p>

              <h2 className="text-2xl font-elegant font-bold text-foreground mt-10 mb-4">Cookies</h2>
              <p>
                Ce site peut utiliser des cookies techniques nécessaires à son bon fonctionnement. Des cookies tiers peuvent
                être déposés par nos partenaires affiliés (Booking.com, Skyscanner, Amazon, etc.) lorsque vous cliquez sur
                un lien d'affiliation.
              </p>
              <p>
                Vous pouvez refuser ou retirer votre accord à tout moment grâce au bouton ci-dessous. Votre choix est mémorisé pendant six mois.
              </p>

              <button type="button" onClick={openConsentPreferences} className="underline text-ocean">Modifier mes préférences de confidentialité</button>
              <h2 className="text-2xl font-elegant font-bold text-foreground mt-10 mb-4">Outils d'analyse</h2>
              <p>
                Avec votre consentement, Google Analytics et Vercel Analytics sont utilisés pour mesurer l’audience et améliorer le site. Ces services peuvent traiter des données de navigation. La publicité AdSense reste désactivée tant que son dispositif de consentement n’a pas été validé.
              </p>

              <h2 className="text-2xl font-elegant font-bold text-foreground mt-10 mb-4">Vos droits</h2>
              <p>
                Conformément au RGPD, vous disposez d'un droit d'accès, de rectification et de suppression des données
                vous concernant. Pour exercer ces droits, contactez-nous à : contact@cap-sur-le-monde.com
              </p>

              <h2 className="text-2xl font-elegant font-bold text-foreground mt-10 mb-4">Liens externes</h2>
              <p>
                Ce site contient des liens vers des sites tiers. Nous ne sommes pas responsables du contenu ni de la
                politique de confidentialité de ces sites.
              </p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default PolitiqueConfidentialite;
