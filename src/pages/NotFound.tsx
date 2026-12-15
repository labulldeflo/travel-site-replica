import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import SEO from "@/components/SEO";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <>
    <SEO
      title="Page introuvable (404)"
      description="Cette page n’existe pas ou n’est plus disponible. Retrouvez les guides et destinations sur Cap sur le Monde."
      url={location.pathname}
      noindex
      omitCanonical
    />
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-gray-600">Cette page est introuvable</p>
        <Link to="/" className="text-blue-500 underline hover:text-blue-700">
          Retour à l’accueil
        </Link>
      </div>
    </div>
    </>
  );
};

export default NotFound;