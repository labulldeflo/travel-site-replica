import React, { useEffect, Suspense, lazy } from "react";
import CookieConsent from "@/components/CookieConsent";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import LoadingPage from "@/components/LoadingPage"; // Créer un composant simple de chargement

// --- 1. Définition des Composants Lazy-Loaded (Lazy Loading) ---

// PAGES STATIQUES & GÉNÉRALES
const Index = lazy(() => import("./pages/Index"));
const Destinations = lazy(() => import("./pages/Destinations"));
const Guides = lazy(() => import("./pages/Guides"));
const Tests = lazy(() => import("./pages/Tests"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const GuideGratuit = lazy(() => import("./pages/GuideGratuit"));
const RessourcesGratuites = lazy(() => import("./pages/RessourcesGratuites"));
const Blog = lazy(() => import("./pages/Blog"));
const Premium = lazy(() => import("./pages/Premium"));
const PreparerVoyage = lazy(() => import("./pages/PreparerVoyage"));
const EquipementVoyage = lazy(() => import("./pages/EquipementVoyage"));
const MeilleurAdaptateurUniversel = lazy(() => import("./pages/comparatifs/MeilleurAdaptateurUniversel"));
const MeilleureAssuranceVoyage = lazy(() => import("./pages/comparatifs/MeilleureAssuranceVoyage"));
const MeilleureEsimInternationale = lazy(() => import("./pages/comparatifs/MeilleureEsimInternationale"));
const MeilleureCarteBancaireVoyage = lazy(() => import("./pages/comparatifs/MeilleureCarteBancaireVoyage"));
const MeilleurVpnVoyage = lazy(() => import("./pages/comparatifs/MeilleurVpnVoyage"));
const MeilleureLocationVoitureEtranger = lazy(() => import("./pages/comparatifs/MeilleureLocationVoitureEtranger"));
const MeilleureBatterieExterneVoyage = lazy(() => import("./pages/comparatifs/MeilleureBatterieExterneVoyage"));
const VisaVietnamFormalites = lazy(() => import("./pages/blog/VisaVietnamFormalites"));
const ApplicationsIndispensablesVoyage = lazy(() => import("./pages/blog/ApplicationsIndispensablesVoyage"));
const ErreursAEviterVoyage = lazy(() => import("./pages/blog/ErreursAEviterVoyage"));
const BudgetVoyagePilier = lazy(() => import("./pages/BudgetVoyagePilier"));
const PlanificateurBudget = lazy(() => import("./pages/PlanificateurBudget"));
const MentionsLegales = lazy(() => import("./pages/MentionsLegales"));
const PolitiqueConfidentialite = lazy(() => import("./pages/PolitiqueConfidentialite"));

// RESSOURCES GRATUITES - Pages dédiées
const ChecklistDocumentsVoyage = lazy(() => import("./pages/ressources/ChecklistDocumentsVoyage"));
const ChecklistValiseDestination = lazy(() => import("./pages/ressources/ChecklistValiseDestination"));
const GuideAsieSudEst = lazy(() => import("./pages/ressources/GuideAsieSudEst"));
const GuideEurope = lazy(() => import("./pages/ressources/GuideEurope"));
const GuideAfrique = lazy(() => import("./pages/ressources/GuideAfrique"));
const GuideTourDuMonde = lazy(() => import("./pages/ressources/GuideTourDuMonde"));
const TopApplisVoyage = lazy(() => import("./pages/ressources/TopApplisVoyage"));
const PlanificateurVoyage = lazy(() => import("./pages/ressources/PlanificateurVoyage"));
const ListeValiseVoyage = lazy(() => import("./pages/ressources/ListeValiseVoyage"));
const ErreursVoyage = lazy(() => import("./pages/ressources/ErreursVoyage"));

// BLOG ARTICLES
const OrganiserTourMondeBudget = lazy(() => import("./pages/blog/OrganiserTourMondeBudget"));
const DestinationsVoyagerSeule50Ans = lazy(() => import("./pages/blog/DestinationsVoyagerSeule50Ans"));

// Blog - Itinéraires, Budget, Quand Partir (Asie du Sud-Est)
const ItineraireVietnam10Jours = lazy(() => import("./pages/blog/ItineraireVietnam10Jours"));
const ItineraireVietnam15Jours = lazy(() => import("./pages/blog/ItineraireVietnam15Jours"));
const BudgetVoyageVietnam = lazy(() => import("./pages/blog/BudgetVoyageVietnam"));
const QuandPartirVietnam = lazy(() => import("./pages/blog/QuandPartirVietnam"));
const ItineraireThailande10Jours = lazy(() => import("./pages/blog/ItineraireThailande10Jours"));
const BudgetVoyageThailande = lazy(() => import("./pages/blog/BudgetVoyageThailande"));
const QuandPartirThailande = lazy(() => import("./pages/blog/QuandPartirThailande"));
const ItineraireCambodge10Jours = lazy(() => import("./pages/blog/ItineraireCambodge10Jours"));
const BudgetVoyageCambodge = lazy(() => import("./pages/blog/BudgetVoyageCambodge"));
const QuandPartirCambodge = lazy(() => import("./pages/blog/QuandPartirCambodge"));
const ItineraireIndonesie10Jours = lazy(() => import("./pages/blog/ItineraireIndonesie10Jours"));
const BudgetVoyageIndonesie = lazy(() => import("./pages/blog/BudgetVoyageIndonesie"));
const QuandPartirIndonesie = lazy(() => import("./pages/blog/QuandPartirIndonesie"));
const ItineraireLaos10Jours = lazy(() => import("./pages/blog/ItineraireLaos10Jours"));
const BudgetVoyageLaos = lazy(() => import("./pages/blog/BudgetVoyageLaos"));
const QuandPartirLaos = lazy(() => import("./pages/blog/QuandPartirLaos"));
const QuandPartirJapon = lazy(() => import("./pages/blog/QuandPartirJapon"));

// Blog - Cluster SEO Japon complet
const GuideCompletJapon = lazy(() => import("./pages/blog/GuideCompletJapon"));
const ItineraireJapon7Jours = lazy(() => import("./pages/blog/ItineraireJapon7Jours"));
const ItineraireJapon10Jours = lazy(() => import("./pages/blog/ItineraireJapon10Jours"));
const ItineraireJapon2Semaines = lazy(() => import("./pages/blog/ItineraireJapon2Semaines"));
const RoadTripEurope2026 = lazy(() => import("./pages/blog/RoadTripEurope2026"));
const BudgetRoadTripIslande2026 = lazy(() => import("./pages/blog/BudgetRoadTripIslande2026"));
const JaponPasCherAstuces = lazy(() => import("./pages/blog/JaponPasCherAstuces")); // ✅ AJOUTÉ
const BudgetVoyageJapon = lazy(() => import("./pages/blog/BudgetVoyageJapon"));
const QueFaireKyoto = lazy(() => import("./pages/blog/QueFaireKyoto"));
const QueFaireOsaka = lazy(() => import("./pages/blog/QueFaireOsaka"));
const QueFaireHiroshima = lazy(() => import("./pages/blog/QueFaireHiroshima"));
const QueFaireNara = lazy(() => import("./pages/blog/QueFaireNara"));
const QueFaireSapporo = lazy(() => import("./pages/blog/QueFaireSapporo"));
const QueFaireFukuoka = lazy(() => import("./pages/blog/QueFaireFukuoka"));
const CommentDeplacerJapon = lazy(() => import("./pages/blog/CommentDeplacerJapon"));
const JRPassJapon = lazy(() => import("./pages/blog/JRPassJapon"));
const OuDormirJapon = lazy(() => import("./pages/blog/OuDormirJapon"));
const QuartiersLogerTokyo = lazy(() => import("./pages/blog/QuartiersLogerTokyo"));
const QuartiersLogerKyoto = lazy(() => import("./pages/blog/QuartiersLogerKyoto"));
const TrainsJaponais = lazy(() => import("./pages/blog/TrainsJaponais"));
const InternetEsimJapon = lazy(() => import("./pages/blog/InternetEsimJapon"));
const AssuranceVoyageJapon = lazy(() => import("./pages/blog/AssuranceVoyageJapon"));
const TemplesJapon = lazy(() => import("./pages/blog/TemplesJapon"));
const PaysagesJapon = lazy(() => import("./pages/blog/PaysagesJapon"));
const VillagesTraditionnelsJapon = lazy(() => import("./pages/blog/VillagesTraditionnelsJapon"));
const ChateauxJapon = lazy(() => import("./pages/blog/ChateauxJapon"));
const FestivalsJapon = lazy(() => import("./pages/blog/FestivalsJapon"));
const JaponPrintemps = lazy(() => import("./pages/blog/JaponPrintemps"));
const JaponEte = lazy(() => import("./pages/blog/JaponEte"));
const JaponAutomne = lazy(() => import("./pages/blog/JaponAutomne"));
const JaponHiver = lazy(() => import("./pages/blog/JaponHiver"));
const CerisiersJapon = lazy(() => import("./pages/blog/CerisiersJapon"));
const VoyageJaponPasCher = lazy(() => import("./pages/blog/VoyageJaponPasCher"));
const CoutRepasJapon = lazy(() => import("./pages/blog/CoutRepasJapon"));
const PrixHotelsJapon = lazy(() => import("./pages/blog/PrixHotelsJapon"));
const BudgetTransportJapon = lazy(() => import("./pages/blog/BudgetTransportJapon"));
const MeilleuresActivitesTokyo = lazy(() => import("./pages/blog/MeilleuresActivitesTokyo"));
const ExcursionsDepuisTokyo = lazy(() => import("./pages/blog/ExcursionsDepuisTokyo"));
const MeilleursHotelsTokyo = lazy(() => import("./pages/blog/MeilleursHotelsTokyo"));
const MeilleursHotelsKyoto = lazy(() => import("./pages/blog/MeilleursHotelsKyoto"));
const MeilleuresActivitesKyoto = lazy(() => import("./pages/blog/MeilleuresActivitesKyoto"));

// Blog - Clusters SEO : Maroc, Mexique, Pérou
const ItineraireMaroc10Jours = lazy(() => import("./pages/blog/ItineraireMaroc10Jours"));
const BudgetVoyageMaroc = lazy(() => import("./pages/blog/BudgetVoyageMaroc"));
const QuandPartirMaroc = lazy(() => import("./pages/blog/QuandPartirMaroc"));
const ItineraireMexique10Jours = lazy(() => import("./pages/blog/ItineraireMexique10Jours"));
const BudgetVoyageMexique = lazy(() => import("./pages/blog/BudgetVoyageMexique"));
const QuandPartirMexique = lazy(() => import("./pages/blog/QuandPartirMexique"));
const ItinerairePerou10Jours = lazy(() => import("./pages/blog/ItinerairePerou10Jours"));
const BudgetVoyagePerou = lazy(() => import("./pages/blog/BudgetVoyagePerou"));
const QuandPartirPerou = lazy(() => import("./pages/blog/QuandPartirPerou"));

// Blog - Clusters SEO : Europe du Sud (Grèce, Croatie, Portugal, Italie, Espagne)
const ItineraireGrece10Jours = lazy(() => import("./pages/blog/ItineraireGrece10Jours"));
const BudgetVoyageGrece = lazy(() => import("./pages/blog/BudgetVoyageGrece"));
const QuandPartirGrece = lazy(() => import("./pages/blog/QuandPartirGrece"));
const ItineraireCroatie10Jours = lazy(() => import("./pages/blog/ItineraireCroatie10Jours"));
const BudgetVoyageCroatie = lazy(() => import("./pages/blog/BudgetVoyageCroatie"));
const QuandPartirCroatie = lazy(() => import("./pages/blog/QuandPartirCroatie"));
const ItinerairePortugal10Jours = lazy(() => import("./pages/blog/ItinerairePortugal10Jours"));
const BudgetVoyagePortugal = lazy(() => import("./pages/blog/BudgetVoyagePortugal"));
const QuandPartirPortugal = lazy(() => import("./pages/blog/QuandPartirPortugal"));
const ItineraireItalie10Jours = lazy(() => import("./pages/blog/ItineraireItalie10Jours"));
const BudgetVoyageItalie = lazy(() => import("./pages/blog/BudgetVoyageItalie"));
const QuandPartirItalie = lazy(() => import("./pages/blog/QuandPartirItalie"));
const ItineraireEspagne10Jours = lazy(() => import("./pages/blog/ItineraireEspagne10Jours"));
const BudgetVoyageEspagne = lazy(() => import("./pages/blog/BudgetVoyageEspagne"));
const QuandPartirEspagne = lazy(() => import("./pages/blog/QuandPartirEspagne"));

// Blog - Que Faire à [Ville]
const QueFaireTokyo = lazy(() => import("./pages/blog/QueFaireTokyo"));
const QueFaireRome = lazy(() => import("./pages/blog/QueFaireRome"));
const QueFaireBangkok = lazy(() => import("./pages/blog/QueFaireBangkok"));
const QueFaireParis = lazy(() => import("./pages/blog/QueFaireParis"));
const QueFaireBarcelone = lazy(() => import("./pages/blog/QueFaireBarcelone"));

// Blog - Meilleures Choses à Faire à [Ville]
const MeilleuresChosesTokyo = lazy(() => import("./pages/blog/MeilleuresChosesTokyo"));
const MeilleuresChosesRome = lazy(() => import("./pages/blog/MeilleuresChosesRome"));
const MeilleuresChosesBangkok = lazy(() => import("./pages/blog/MeilleuresChosesBangkok"));
const MeilleuresChosesParis = lazy(() => import("./pages/blog/MeilleuresChosesParis"));
const MeilleuresChosesBarcelone = lazy(() => import("./pages/blog/MeilleuresChosesBarcelone"));

const NotFound = lazy(() => import("./pages/NotFound"));
const Recherche = lazy(() => import("./pages/Recherche"));

// COMPARATIFS
const MeilleureEsimJapon = lazy(() => import("./pages/comparatifs/MeilleureEsimJapon"));
const MeilleureAssuranceVoyageJapon = lazy(() => import("./pages/comparatifs/MeilleureAssuranceVoyageJapon"));
const MeilleureValiseCabine = lazy(() => import("./pages/comparatifs/MeilleureValiseCabine"));
const MeilleurSacADosCabine = lazy(() => import("./pages/comparatifs/MeilleurSacADosCabine"));
const MeilleurOreillerVoyage = lazy(() => import("./pages/comparatifs/MeilleurOreillerVoyage"));
const MeilleursAccessoiresVoyage = lazy(() => import("./pages/comparatifs/MeilleursAccessoiresVoyage"));
const MeilleurEquipementTechVoyage = lazy(() => import("./pages/comparatifs/MeilleurEquipementTechVoyage"));
const MeilleursVetementsVoyage = lazy(() => import("./pages/comparatifs/MeilleursVetementsVoyage"));

// BONS PLANS
const BonsPlansVols = lazy(() => import("./pages/BonsPlansVols"));
const BonsPlansHebergement = lazy(() => import("./pages/BonsPlansHebergement"));
const BonsPlansCartesSIM = lazy(() => import("./pages/BonsPlansCartesSIM"));
const RessourcesVoyage = lazy(() => import("./pages/RessourcesVoyage"));

// REGIONS (Continent/Sous-continents)
const Europe = lazy(() => import("./pages/Europe"));
const Afrique = lazy(() => import("./pages/Afrique"));
const Amerique = lazy(() => import("./pages/Amerique"));

// DESTINATIONS (Pays) - Regroupement suggéré pour la clarté
const DestinationsList = {
  // Asie du Sud-Est
  Vietnam: lazy(() => import("./pages/Vietnam")),
  Cambodge: lazy(() => import("./pages/Cambodge")),
  Thailande: lazy(() => import("./pages/Thailande")),
  Laos: lazy(() => import("./pages/Laos")),
  Birmanie: lazy(() => import("./pages/Birmanie")),
  Malaisie: lazy(() => import("./pages/Malaisie")),
  Singapour: lazy(() => import("./pages/Singapour")),
  Indonesie: lazy(() => import("./pages/Indonesie")),
  Philippines: lazy(() => import("./pages/Philippines")),
  Brunei: lazy(() => import("./pages/Brunei")),
  TimorOriental: lazy(() => import("./pages/TimorOriental")),
  Japon: lazy(() => import("./pages/Japon")),
  CoreeDuSud: lazy(() => import("./pages/CoreeDuSud")),

  // Europe
  France: lazy(() => import("./pages/France")),
  Italie: lazy(() => import("./pages/Italie")),
  Espagne: lazy(() => import("./pages/Espagne")),
  Grece: lazy(() => import("./pages/Grece")),
  Portugal: lazy(() => import("./pages/Portugal")),
  Croatie: lazy(() => import("./pages/Croatie")),
  Suisse: lazy(() => import("./pages/Suisse")),
  Autriche: lazy(() => import("./pages/Autriche")),
  Islande: lazy(() => import("./pages/Islande")),
  Irlande: lazy(() => import("./pages/Irlande")),
  Norvege: lazy(() => import("./pages/Norvege")),
  Hongrie: lazy(() => import("./pages/Hongrie")),

  // Afrique
  Maroc: lazy(() => import("./pages/Maroc")),
  Egypte: lazy(() => import("./pages/Egypte")),
  Kenya: lazy(() => import("./pages/Kenya")),
  Tanzanie: lazy(() => import("./pages/Tanzanie")),
  AfriqueDuSud: lazy(() => import("./pages/AfriqueDuSud")),
  Madagascar: lazy(() => import("./pages/Madagascar")),

  // Amérique
  USA: lazy(() => import("./pages/USA")),
  Canada: lazy(() => import("./pages/Canada")),
  Mexique: lazy(() => import("./pages/Mexique")),
  Perou: lazy(() => import("./pages/Perou")),
  Bresil: lazy(() => import("./pages/Bresil")),
  Argentine: lazy(() => import("./pages/Argentine")),
  Chili: lazy(() => import("./pages/Chili")),
  Colombie: lazy(() => import("./pages/Colombie")),
};

// GUIDES THÉMATIQUES GÉNÉRAUX
const GuideBudget = lazy(() => import("./pages/GuideBudget"));
const GuideCouple = lazy(() => import("./pages/GuideCouple"));
const GuidePhoto = lazy(() => import("./pages/GuidePhoto"));
const GuidePlanification = lazy(() => import("./pages/GuidePlanification"));
const GuideSecurite = lazy(() => import("./pages/GuideSecurite"));
const GuideVol = lazy(() => import("./pages/GuideVol"));
const GuideMeilleursSites = lazy(() => import("./pages/guides/GuideMeilleursSites"));
const GuidePreparerVoyage = lazy(() => import("./pages/guides/GuidePreparerVoyage"));
const GuideItineraireVoyage = lazy(() => import("./pages/guides/GuideItineraireVoyage"));
const GuideBudgetVoyage = lazy(() => import("./pages/guides/GuideBudgetVoyage"));
const GuideQueMettreValise = lazy(() => import("./pages/guides/GuideQueMettreValise"));
const GuideOuVoyager = lazy(() => import("./pages/guides/GuideOuVoyager"));

// GUIDES THÉMATIQUES PAR PAYS
const CountryGuides = {
  // Vietnam
  GuideCompletVietnam: lazy(() => import("./pages/guides/GuideCompletVietnam")),
  BudgetVietnam: lazy(() => import("./pages/guides/BudgetVietnam")),
  StreetFoodVietnam: lazy(() => import("./pages/guides/StreetFoodVietnam")),
  TransportVietnam: lazy(() => import("./pages/guides/TransportVietnam")),
  VietnamFamille: lazy(() => import("./pages/guides/VietnamFamille")),
  PhotoVietnam: lazy(() => import("./pages/guides/PhotoVietnam")),
  // Thaïlande
  GuideCompletThailande: lazy(() => import("./pages/guides/GuideCompletThailande")),
  BudgetThailande: lazy(() => import("./pages/guides/BudgetThailande")),
  StreetFoodThailande: lazy(() => import("./pages/guides/StreetFoodThailande")),
  TransportThailande: lazy(() => import("./pages/guides/TransportThailande")),
  ThailandeFamille: lazy(() => import("./pages/guides/ThailandeFamille")),
  PhotoThailande: lazy(() => import("./pages/guides/PhotoThailande")),
  // Cambodge
  GuideCompletCambodge: lazy(() => import("./pages/guides/GuideCompletCambodge")),
  BudgetCambodge: lazy(() => import("./pages/guides/BudgetCambodge")),
  StreetFoodCambodge: lazy(() => import("./pages/guides/StreetFoodCambodge")),
  TransportCambodge: lazy(() => import("./pages/guides/TransportCambodge")),
  // Laos
  GuideCompletLaos: lazy(() => import("./pages/guides/GuideCompletLaos")),
  BudgetLaos: lazy(() => import("./pages/guides/BudgetLaos")),
  TransportLaos: lazy(() => import("./pages/guides/TransportLaos")),
  // Indonésie
  GuideCompletIndonesie: lazy(() => import("./pages/guides/GuideCompletIndonesie")),
  BudgetIndonesie: lazy(() => import("./pages/guides/BudgetIndonesie")),
  StreetFoodIndonesie: lazy(() => import("./pages/guides/StreetFoodIndonesie")),
  TransportIndonesie: lazy(() => import("./pages/guides/TransportIndonesie")),
  // Maroc
  GuideCompletMaroc: lazy(() => import("./pages/guides/GuideCompletMaroc")),
  BudgetMaroc: lazy(() => import("./pages/guides/BudgetMaroc")),
  StreetFoodMaroc: lazy(() => import("./pages/guides/StreetFoodMaroc")),
  TransportMaroc: lazy(() => import("./pages/guides/TransportMaroc")),
  // Portugal
  GuideCompletPortugal: lazy(() => import("./pages/guides/GuideCompletPortugal")),
  BudgetPortugal: lazy(() => import("./pages/guides/BudgetPortugal")),
  StreetFoodPortugal: lazy(() => import("./pages/guides/StreetFoodPortugal")),
  TransportPortugal: lazy(() => import("./pages/guides/TransportPortugal")),
  // Espagne
  GuideCompletEspagne: lazy(() => import("./pages/guides/GuideCompletEspagne")),
  BudgetEspagne: lazy(() => import("./pages/guides/BudgetEspagne")),
  StreetFoodEspagne: lazy(() => import("./pages/guides/StreetFoodEspagne")),
  TransportEspagne: lazy(() => import("./pages/guides/TransportEspagne")),
  // Italie
  GuideCompletItalie: lazy(() => import("./pages/guides/GuideCompletItalie")),
  BudgetItalie: lazy(() => import("./pages/guides/BudgetItalie")),
  StreetFoodItalie: lazy(() => import("./pages/guides/StreetFoodItalie")),
  TransportItalie: lazy(() => import("./pages/guides/TransportItalie")),
};

// ARTICLES DE BLOG
const Articles = {
  // Articles par Pays
  ArticleVietnam: lazy(() => import("./pages/ArticleVietnam")),

  // Articles Asie - Japon
  ArticleTokyo: lazy(() => import("./pages/ArticleTokyo")),
  ArticleKyoto: lazy(() => import("./pages/ArticleKyoto")),
  ArticleOsaka: lazy(() => import("./pages/ArticleOsaka")),

  // Articles Asie - Corée du Sud
  ArticleSeoul: lazy(() => import("./pages/ArticleSeoul")),
  ArticleBusan: lazy(() => import("./pages/ArticleBusan")),
  ArticleThailande: lazy(() => import("./pages/ArticleThailande")),
  ArticleCambodge: lazy(() => import("./pages/ArticleCambodge")),
  ArticleLaos: lazy(() => import("./pages/ArticleLaos")),
  ArticleMalaisie: lazy(() => import("./pages/ArticleMalaisie")),

  // Articles par Ville/Thématique (Vietnam)
  ArticleHanoi: lazy(() => import("./pages/ArticleHanoi")),
  ArticleHaLong: lazy(() => import("./pages/ArticleHaLong")),
  ArticleHoiAn: lazy(() => import("./pages/ArticleHoiAn")),
  ArticleHoChiMinh: lazy(() => import("./pages/ArticleHoChiMinh")),

  // Articles Asie - Laos
  ArticleLuangPrabang: lazy(() => import("./pages/ArticleLuangPrabang")),
  ArticleVangVieng: lazy(() => import("./pages/ArticleVangVieng")),
  ArticleVientiane: lazy(() => import("./pages/ArticleVientiane")),

  // Articles Asie - Cambodge
  ArticleSiemReap: lazy(() => import("./pages/ArticleSiemReap")),
  ArticlePhnomPenh: lazy(() => import("./pages/ArticlePhnomPenh")),
  ArticleSihanoukville: lazy(() => import("./pages/ArticleSihanoukville")),

  // Articles Europe
  ArticleParis: lazy(() => import("./pages/ArticleParis")),
  ArticleProvence: lazy(() => import("./pages/ArticleProvence")),
  ArticleAlpes: lazy(() => import("./pages/ArticleAlpes")),
  ArticleRome: lazy(() => import("./pages/ArticleRome")),
  ArticleToscane: lazy(() => import("./pages/ArticleToscane")),
  ArticleVenise: lazy(() => import("./pages/ArticleVenise")),
  ArticleBarcelone: lazy(() => import("./pages/ArticleBarcelone")),
  ArticleMadrid: lazy(() => import("./pages/ArticleMadrid")),
  ArticleAndalousie: lazy(() => import("./pages/ArticleAndalousie")),
  ArticleDubrovnik: lazy(() => import("./pages/ArticleDubrovnik")),
  ArticleSplit: lazy(() => import("./pages/ArticleSplit")),
  ArticlePlitvice: lazy(() => import("./pages/ArticlePlitvice")),
  
  // Articles Europe - Grèce
  ArticleAthenes: lazy(() => import("./pages/ArticleAthenes")),
  ArticleSantorin: lazy(() => import("./pages/ArticleSantorin")),
  ArticleMykonos: lazy(() => import("./pages/ArticleMykonos")),
  ArticleCrete: lazy(() => import("./pages/ArticleCrete")),
  
  // Articles Europe - Portugal
  ArticleLisbonne: lazy(() => import("./pages/ArticleLisbonne")),
  ArticlePorto: lazy(() => import("./pages/ArticlePorto")),
  ArticleAlgarve: lazy(() => import("./pages/ArticleAlgarve")),

  // Articles Asie - Thaïlande
  ArticleBangkok: lazy(() => import("./pages/ArticleBangkok")),
  ArticleChiangMai: lazy(() => import("./pages/ArticleChiangMai")),
  ArticleIlesSudThailande: lazy(() => import("./pages/ArticleIlesSudThailande")),

  // Articles Asie - Indonésie
  ArticleBali: lazy(() => import("./pages/ArticleBali")),
  ArticleJava: lazy(() => import("./pages/ArticleJava")),

  // Articles Asie - Malaisie
  ArticleKualaLumpur: lazy(() => import("./pages/ArticleKualaLumpur")),
  ArticlePenang: lazy(() => import("./pages/ArticlePenang")),
  ArticleBorneo: lazy(() => import("./pages/ArticleBorneo")),

  // Articles Afrique - Maroc
  ArticleMarrakech: lazy(() => import("./pages/ArticleMarrakech")),
  ArticleFes: lazy(() => import("./pages/ArticleFes")),
  ArticleSahara: lazy(() => import("./pages/ArticleSahara")),
  ArticleChefchaouen: lazy(() => import("./pages/ArticleChefchaouen")),

  // Articles Afrique - Égypte
  ArticleCaire: lazy(() => import("./pages/ArticleCaire")),
  ArticleGizeh: lazy(() => import("./pages/ArticleGizeh")),
  ArticleLuxor: lazy(() => import("./pages/ArticleLuxor")),
  ArticleAlexandrie: lazy(() => import("./pages/ArticleAlexandrie")),

  // Articles Amérique - Canada
  ArticleBanff: lazy(() => import("./pages/ArticleBanff")),
  ArticleVancouver: lazy(() => import("./pages/ArticleVancouver")),
  ArticleMontreal: lazy(() => import("./pages/ArticleMontreal")),
  ArticleQuebec: lazy(() => import("./pages/ArticleQuebec")),
  ArticleToronto: lazy(() => import("./pages/ArticleToronto")),

  // Articles Amérique - USA
  ArticleNewYork: lazy(() => import("./pages/ArticleNewYork")),
  ArticleGrandCanyon: lazy(() => import("./pages/ArticleGrandCanyon")),
  ArticleLasVegas: lazy(() => import("./pages/ArticleLasVegas")),
  ArticleLosAngeles: lazy(() => import("./pages/ArticleLosAngeles")),
  ArticleSanFrancisco: lazy(() => import("./pages/ArticleSanFrancisco")),

  // Articles Amérique - Pérou
  ArticleLima: lazy(() => import("./pages/ArticleLima")),
  ArticleMachuPicchu: lazy(() => import("./pages/ArticleMachuPicchu")),
  ArticleArequipa: lazy(() => import("./pages/ArticleArequipa")),
  ArticleTiticaca: lazy(() => import("./pages/ArticleTiticaca")),

  // Articles Amérique - Argentine
  ArticleBuenosAires: lazy(() => import("./pages/ArticleBuenosAires")),
  ArticleMendoza: lazy(() => import("./pages/ArticleMendoza")),
  ArticleIguazu: lazy(() => import("./pages/ArticleIguazu")),
  ArticleSalta: lazy(() => import("./pages/ArticleSalta")),
  ArticlePeninsulaValdes: lazy(() => import("./pages/ArticlePeninsulaValdes")),

  // Articles Europe - Autriche
  ArticleVienne: lazy(() => import("./pages/ArticleVienne")),
  ArticleSalzbourg: lazy(() => import("./pages/ArticleSalzbourg")),
  ArticleTyrol: lazy(() => import("./pages/ArticleTyrol")),

  // Articles Europe - Norvège
  ArticleOslo: lazy(() => import("./pages/ArticleOslo")),
  ArticleFjords: lazy(() => import("./pages/ArticleFjords")),
  ArticleBergen: lazy(() => import("./pages/ArticleBergen")),

  // Articles Europe - France (supplémentaires)
  ArticleLyon: lazy(() => import("./pages/ArticleLyon")),
  ArticleCoteDazur: lazy(() => import("./pages/ArticleCoteDazur")),
  ArticleAlsace: lazy(() => import("./pages/ArticleAlsace")),

  // Articles Europe - Irlande
  ArticleDublin: lazy(() => import("./pages/ArticleDublin")),
  ArticleGalway: lazy(() => import("./pages/ArticleGalway")),

  // Articles Europe - Hongrie
  ArticleBudapest: lazy(() => import("./pages/ArticleBudapest")),

  // Articles Europe - Suisse
  ArticleZurich: lazy(() => import("./pages/ArticleZurich")),
  ArticleGeneve: lazy(() => import("./pages/ArticleGeneve")),

  // Articles Afrique - Afrique du Sud
  ArticleCapeTown: lazy(() => import("./pages/ArticleCapeTown")),

  // Articles Amérique - Brésil
  ArticleRio: lazy(() => import("./pages/ArticleRio")),
  ArticleSaoPaulo: lazy(() => import("./pages/ArticleSaoPaulo")),
  ArticleAmazonie: lazy(() => import("./pages/ArticleAmazonie")),
  ArticleSalvador: lazy(() => import("./pages/ArticleSalvador")),

  // Articles Amérique - Mexique
  ArticleMexico: lazy(() => import("./pages/ArticleMexico")),
  ArticleCancun: lazy(() => import("./pages/ArticleCancun")),
  ArticleOaxaca: lazy(() => import("./pages/ArticleOaxaca")),

  // Articles Amérique - Chili
  ArticleSantiago: lazy(() => import("./pages/ArticleSantiago")),
  ArticleAtacama: lazy(() => import("./pages/ArticleAtacama")),
  ArticleTorresDelPaine: lazy(() => import("./pages/ArticleTorresDelPaine")),

  // Articles Amérique - Colombie
  ArticleBogota: lazy(() => import("./pages/ArticleBogota")),
  ArticleCartagene: lazy(() => import("./pages/ArticleCartagene")),
  ArticleMedellin: lazy(() => import("./pages/ArticleMedellin")),

  // Articles Asie - Birmanie
  ArticleYangon: lazy(() => import("./pages/ArticleYangon")),
  ArticleBagan: lazy(() => import("./pages/ArticleBagan")),
  ArticleMandalay: lazy(() => import("./pages/ArticleMandalay")),

  // Articles Asie - Philippines
  ArticleManille: lazy(() => import("./pages/ArticleManille")),
  ArticlePalawan: lazy(() => import("./pages/ArticlePalawan")),
  ArticleBoracay: lazy(() => import("./pages/ArticleBoracay")),

  // Articles Asie - Singapour
  ArticleSingapour: lazy(() => import("./pages/ArticleSingapour")),

  // Articles Asie - Brunei
  ArticleBrunei: lazy(() => import("./pages/ArticleBrunei")),

  // Articles Asie - Timor Oriental
  ArticleTimorOriental: lazy(() => import("./pages/ArticleTimorOriental")),

  // Articles Afrique - Kenya
  ArticleNairobi: lazy(() => import("./pages/ArticleNairobi")),
  ArticleMasaiMara: lazy(() => import("./pages/ArticleMasaiMara")),

  // Articles Afrique - Madagascar
  ArticleAntananarivo: lazy(() => import("./pages/ArticleAntananarivo")),
  ArticleAlleeBaobabs: lazy(() => import("./pages/ArticleAlleeBaobabs")),

  // Articles Afrique - Tanzanie
  ArticleZanzibar: lazy(() => import("./pages/ArticleZanzibar")),
  ArticleKilimandjaro: lazy(() => import("./pages/ArticleKilimandjaro")),

  // Articles Thématiques
  ArticleIslande: lazy(() => import("./pages/ArticleIslande")),
  ArticleIndonesie: lazy(() => import("./pages/ArticleIndonesie")),
  ArticlePatagonie: lazy(() => import("./pages/ArticlePatagonie")),
};

const queryClient = new QueryClient();

// --- 2. Composant de Configuration des Routes (pour la lisibilité) ---
const AppRoutes = () => {
  return (
    <Routes>
      {/* PAGES GÉNÉRALES */}
      <Route path="/" element={<Index />} />
      <Route path="/destinations" element={<Destinations />} />
      <Route path="/guides" element={<Guides />} />
      <Route path="/tests" element={<Tests />} />
      <Route path="/a-propos" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/guide-gratuit" element={<GuideGratuit />} />
      <Route path="/ressources-gratuites" element={<RessourcesGratuites />} />
      <Route path="/ressources/checklist-documents-voyage" element={<ChecklistDocumentsVoyage />} />
      <Route path="/ressources/checklist-valise-destination" element={<ChecklistValiseDestination />} />
      <Route path="/ressources/guide-asie-sud-est" element={<GuideAsieSudEst />} />
      <Route path="/ressources/guide-europe" element={<GuideEurope />} />
      <Route path="/ressources/guide-afrique" element={<GuideAfrique />} />
      <Route path="/ressources/guide-tour-du-monde" element={<GuideTourDuMonde />} />
      <Route path="/ressources/top-applis-voyage" element={<TopApplisVoyage />} />
      <Route path="/ressources-gratuites/planificateur-voyage" element={<PlanificateurVoyage />} />
      <Route path="/ressources-gratuites/liste-valise-voyage" element={<ListeValiseVoyage />} />
      <Route path="/ressources-gratuites/erreurs-voyage" element={<ErreursVoyage />} />
      <Route path="/preparer-voyage" element={<PreparerVoyage />} />
      <Route path="/equipement-voyage" element={<EquipementVoyage />} />
      <Route path="/budget-voyage" element={<BudgetVoyagePilier />} />
      <Route path="/planificateur-budget" element={<PlanificateurBudget />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/organiser-tour-monde-budget-limite" element={<OrganiserTourMondeBudget />} />
      <Route path="/blog/destinations-voyager-seule-50-ans" element={<DestinationsVoyagerSeule50Ans />} />

      {/* Blog - Itinéraires, Budget, Quand Partir (Asie du Sud-Est) */}
      <Route path="/blog/itineraire-vietnam-10-jours" element={<ItineraireVietnam10Jours />} />
      <Route path="/blog/itineraire-vietnam-15-jours" element={<ItineraireVietnam15Jours />} />
      <Route path="/blog/budget-voyage-vietnam" element={<BudgetVoyageVietnam />} />
      <Route path="/blog/quand-partir-vietnam" element={<QuandPartirVietnam />} />
      <Route path="/blog/itineraire-thailande-10-jours" element={<ItineraireThailande10Jours />} />
      <Route path="/blog/budget-voyage-thailande" element={<BudgetVoyageThailande />} />
      <Route path="/blog/quand-partir-thailande" element={<QuandPartirThailande />} />
      <Route path="/blog/itineraire-cambodge-10-jours" element={<ItineraireCambodge10Jours />} />
      <Route path="/blog/budget-voyage-cambodge" element={<BudgetVoyageCambodge />} />
      <Route path="/blog/quand-partir-cambodge" element={<QuandPartirCambodge />} />
      <Route path="/blog/itineraire-indonesie-10-jours" element={<ItineraireIndonesie10Jours />} />
      <Route path="/blog/budget-voyage-indonesie" element={<BudgetVoyageIndonesie />} />
      <Route path="/blog/quand-partir-indonesie" element={<QuandPartirIndonesie />} />
      <Route path="/blog/itineraire-laos-10-jours" element={<ItineraireLaos10Jours />} />
      <Route path="/blog/budget-voyage-laos" element={<BudgetVoyageLaos />} />
      <Route path="/blog/quand-partir-laos" element={<QuandPartirLaos />} />
      <Route path="/blog/quand-partir-japon" element={<QuandPartirJapon />} />

      {/* Blog - Cluster SEO Japon complet */}
      <Route path="/blog/guide-complet-japon" element={<GuideCompletJapon />} />
      <Route path="/blog/itineraire-japon-7-jours" element={<ItineraireJapon7Jours />} />
      <Route path="/blog/itineraire-japon-10-jours" element={<ItineraireJapon10Jours />} />
      <Route path="/blog/itineraire-japon-2-semaines" element={<ItineraireJapon2Semaines />} />
      <Route path="/blog/road-trip-europe-2026" element={<RoadTripEurope2026 />} />
      <Route path="/blog/budget-road-trip-islande-2026" element={<BudgetRoadTripIslande2026 />} />
      <Route path="/blog/japon-pas-cher-astuces-budget" element={<JaponPasCherAstuces />} /> {/* ✅ AJOUTÉ */}
      <Route path="/blog/budget-voyage-japon" element={<BudgetVoyageJapon />} />
      <Route path="/blog/que-faire-kyoto" element={<QueFaireKyoto />} />
      <Route path="/blog/que-faire-osaka" element={<QueFaireOsaka />} />
      <Route path="/blog/que-faire-hiroshima" element={<QueFaireHiroshima />} />
      <Route path="/blog/que-faire-nara" element={<QueFaireNara />} />
      <Route path="/blog/que-faire-sapporo" element={<QueFaireSapporo />} />
      <Route path="/blog/que-faire-fukuoka" element={<QueFaireFukuoka />} />
      <Route path="/blog/comment-se-deplacer-japon" element={<CommentDeplacerJapon />} />
      <Route path="/blog/jr-pass-japon" element={<JRPassJapon />} />
      <Route path="/blog/ou-dormir-japon" element={<OuDormirJapon />} />
      <Route path="/blog/quartiers-loger-tokyo" element={<QuartiersLogerTokyo />} />
      <Route path="/blog/quartiers-loger-kyoto" element={<QuartiersLogerKyoto />} />
      <Route path="/blog/trains-japonais" element={<TrainsJaponais />} />
      <Route path="/blog/internet-esim-japon" element={<InternetEsimJapon />} />
      <Route path="/blog/assurance-voyage-japon" element={<AssuranceVoyageJapon />} />
      <Route path="/blog/temples-japon" element={<TemplesJapon />} />
      <Route path="/blog/paysages-japon" element={<PaysagesJapon />} />
      <Route path="/blog/villages-traditionnels-japon" element={<VillagesTraditionnelsJapon />} />
      <Route path="/blog/chateaux-japon" element={<ChateauxJapon />} />
      <Route path="/blog/festivals-japon" element={<FestivalsJapon />} />
      <Route path="/blog/japon-printemps" element={<JaponPrintemps />} />
      <Route path="/blog/japon-ete" element={<JaponEte />} />
      <Route path="/blog/japon-automne" element={<JaponAutomne />} />
      <Route path="/blog/japon-hiver" element={<JaponHiver />} />
      <Route path="/blog/cerisiers-japon" element={<CerisiersJapon />} />
      <Route path="/blog/voyage-japon-pas-cher" element={<VoyageJaponPasCher />} />
      <Route path="/blog/cout-repas-japon" element={<CoutRepasJapon />} />
      <Route path="/blog/prix-hotels-japon" element={<PrixHotelsJapon />} />
      <Route path="/blog/budget-transport-japon" element={<BudgetTransportJapon />} />
      <Route path="/blog/meilleures-activites-tokyo" element={<MeilleuresActivitesTokyo />} />
      <Route path="/blog/excursions-depuis-tokyo" element={<ExcursionsDepuisTokyo />} />
      <Route path="/blog/meilleurs-hotels-tokyo" element={<MeilleursHotelsTokyo />} />
      <Route path="/blog/meilleurs-hotels-kyoto" element={<MeilleursHotelsKyoto />} />
      <Route path="/blog/meilleures-activites-kyoto" element={<MeilleuresActivitesKyoto />} />
      <Route path="/blog/itineraire-maroc-10-jours" element={<ItineraireMaroc10Jours />} />
      <Route path="/blog/budget-voyage-maroc" element={<BudgetVoyageMaroc />} />
      <Route path="/blog/quand-partir-maroc" element={<QuandPartirMaroc />} />
      <Route path="/blog/itineraire-mexique-10-jours" element={<ItineraireMexique10Jours />} />
      <Route path="/blog/budget-voyage-mexique" element={<BudgetVoyageMexique />} />
      <Route path="/blog/quand-partir-mexique" element={<QuandPartirMexique />} />
      <Route path="/blog/itineraire-perou-10-jours" element={<ItinerairePerou10Jours />} />
      <Route path="/blog/budget-voyage-perou" element={<BudgetVoyagePerou />} />
      <Route path="/blog/quand-partir-perou" element={<QuandPartirPerou />} />

      {/* Blog - Clusters SEO : Europe du Sud */}
      <Route path="/blog/itineraire-grece-10-jours" element={<ItineraireGrece10Jours />} />
      <Route path="/blog/budget-voyage-grece" element={<BudgetVoyageGrece />} />
      <Route path="/blog/quand-partir-grece" element={<QuandPartirGrece />} />
      <Route path="/blog/itineraire-croatie-10-jours" element={<ItineraireCroatie10Jours />} />
      <Route path="/blog/budget-voyage-croatie" element={<BudgetVoyageCroatie />} />
      <Route path="/blog/quand-partir-croatie" element={<QuandPartirCroatie />} />
      <Route path="/blog/itineraire-portugal-10-jours" element={<ItinerairePortugal10Jours />} />
      <Route path="/blog/budget-voyage-portugal" element={<BudgetVoyagePortugal />} />
      <Route path="/blog/quand-partir-portugal" element={<QuandPartirPortugal />} />
      <Route path="/blog/itineraire-italie-10-jours" element={<ItineraireItalie10Jours />} />
      <Route path="/blog/budget-voyage-italie" element={<BudgetVoyageItalie />} />
      <Route path="/blog/quand-partir-italie" element={<QuandPartirItalie />} />
      <Route path="/blog/itineraire-espagne-10-jours" element={<ItineraireEspagne10Jours />} />
      <Route path="/blog/budget-voyage-espagne" element={<BudgetVoyageEspagne />} />
      <Route path="/blog/quand-partir-espagne" element={<QuandPartirEspagne />} />

      {/* Blog - Que Faire à [Ville] */}
      <Route path="/blog/que-faire-tokyo" element={<QueFaireTokyo />} />
      <Route path="/blog/que-faire-rome" element={<QueFaireRome />} />
      <Route path="/blog/que-faire-bangkok" element={<QueFaireBangkok />} />
      <Route path="/blog/que-faire-paris" element={<QueFaireParis />} />
      <Route path="/blog/que-faire-barcelone" element={<QueFaireBarcelone />} />

      {/* Blog - Meilleures Choses à Faire à [Ville] */}
      <Route path="/blog/meilleures-choses-a-faire-tokyo" element={<MeilleuresChosesTokyo />} />
      <Route path="/blog/meilleures-choses-a-faire-rome" element={<MeilleuresChosesRome />} />
      <Route path="/blog/meilleures-choses-a-faire-bangkok" element={<MeilleuresChosesBangkok />} />
      <Route path="/blog/meilleures-choses-a-faire-paris" element={<MeilleuresChosesParis />} />
      <Route path="/blog/meilleures-choses-a-faire-barcelone" element={<MeilleuresChosesBarcelone />} />

      <Route path="/premium" element={<Premium />} />
      <Route path="/mentions-legales" element={<MentionsLegales />} />
      <Route path="/politique-confidentialite" element={<PolitiqueConfidentialite />} />

      {/* BONS PLANS */}
      <Route path="/bons-plans/vols" element={<BonsPlansVols />} />
      <Route path="/bons-plans/hebergement" element={<BonsPlansHebergement />} />
      <Route path="/bons-plans/cartes-sim" element={<BonsPlansCartesSIM />} />
      <Route path="/ressources-voyage" element={<RessourcesVoyage />} />

      {/* REGIONS */}
      <Route path="/europe" element={<Europe />} />
      <Route path="/afrique" element={<Afrique />} />
      <Route path="/amerique" element={<Amerique />} />

      {/* DESTINATIONS DÉTAILLÉES (Pays) */}
      <Route path="/destinations/vietnam" element={<DestinationsList.Vietnam />} />
      <Route path="/destinations/cambodge" element={<DestinationsList.Cambodge />} />
      <Route path="/destinations/thailande" element={<DestinationsList.Thailande />} />
      <Route path="/destinations/laos" element={<DestinationsList.Laos />} />
      <Route path="/destinations/birmanie" element={<DestinationsList.Birmanie />} />
      <Route path="/destinations/malaisie" element={<DestinationsList.Malaisie />} />
      <Route path="/destinations/singapour" element={<DestinationsList.Singapour />} />
      <Route path="/destinations/indonesie" element={<DestinationsList.Indonesie />} />
      <Route path="/destinations/philippines" element={<DestinationsList.Philippines />} />
      <Route path="/destinations/brunei" element={<DestinationsList.Brunei />} />
      <Route path="/destinations/timor-oriental" element={<DestinationsList.TimorOriental />} />
      <Route path="/destinations/japon" element={<DestinationsList.Japon />} />
      <Route path="/destinations/coree-du-sud" element={<DestinationsList.CoreeDuSud />} />
      <Route path="/destinations/france" element={<DestinationsList.France />} />
      <Route path="/destinations/italie" element={<DestinationsList.Italie />} />
      <Route path="/destinations/espagne" element={<DestinationsList.Espagne />} />
      <Route path="/destinations/grece" element={<DestinationsList.Grece />} />
      <Route path="/destinations/portugal" element={<DestinationsList.Portugal />} />
      <Route path="/destinations/croatie" element={<DestinationsList.Croatie />} />
      <Route path="/destinations/suisse" element={<DestinationsList.Suisse />} />
      <Route path="/destinations/autriche" element={<DestinationsList.Autriche />} />
      <Route path="/destinations/islande" element={<DestinationsList.Islande />} />
      <Route path="/destinations/irlande" element={<DestinationsList.Irlande />} />
      <Route path="/destinations/norvege" element={<DestinationsList.Norvege />} />
      <Route path="/destinations/hongrie" element={<DestinationsList.Hongrie />} />
      <Route path="/destinations/maroc" element={<DestinationsList.Maroc />} />
      <Route path="/destinations/egypte" element={<DestinationsList.Egypte />} />
      <Route path="/destinations/kenya" element={<DestinationsList.Kenya />} />
      <Route path="/destinations/tanzanie" element={<DestinationsList.Tanzanie />} />
      <Route path="/destinations/afrique-du-sud" element={<DestinationsList.AfriqueDuSud />} />
      <Route path="/destinations/madagascar" element={<DestinationsList.Madagascar />} />
      <Route path="/destinations/usa" element={<DestinationsList.USA />} />
      <Route path="/destinations/canada" element={<DestinationsList.Canada />} />
      <Route path="/destinations/mexique" element={<DestinationsList.Mexique />} />
      <Route path="/destinations/perou" element={<DestinationsList.Perou />} />
      <Route path="/destinations/bresil" element={<DestinationsList.Bresil />} />
      <Route path="/destinations/argentine" element={<DestinationsList.Argentine />} />
      <Route path="/destinations/chili" element={<DestinationsList.Chili />} />
      <Route path="/destinations/colombie" element={<DestinationsList.Colombie />} />

      {/* GUIDES THÉMATIQUES GÉNÉRAUX */}
      <Route path="/guides/budget" element={<GuideBudget />} />
      <Route path="/guides/couple" element={<GuideCouple />} />
      <Route path="/guides/photo" element={<GuidePhoto />} />
      <Route path="/guides/planification" element={<GuidePlanification />} />
      <Route path="/guides/securite" element={<GuideSecurite />} />
      <Route path="/guides/vol" element={<GuideVol />} />
      <Route path="/guides/meilleurs-sites-reserver-voyage" element={<GuideMeilleursSites />} />
      <Route path="/guides/preparer-voyage" element={<GuidePreparerVoyage />} />
      <Route path="/guides/itineraire-voyage" element={<GuideItineraireVoyage />} />
      <Route path="/guides/budget-voyage" element={<GuideBudgetVoyage />} />
      <Route path="/guides/que-mettre-valise" element={<GuideQueMettreValise />} />
      <Route path="/guides/ou-voyager" element={<GuideOuVoyager />} />

      {/* GUIDES PAR PAYS */}
      <Route path="/guides/guide-complet-vietnam" element={<CountryGuides.GuideCompletVietnam />} />
      <Route path="/guides/budget-vietnam" element={<CountryGuides.BudgetVietnam />} />
      <Route path="/guides/street-food-vietnam" element={<CountryGuides.StreetFoodVietnam />} />
      <Route path="/guides/transport-vietnam" element={<CountryGuides.TransportVietnam />} />
      <Route path="/guides/vietnam-famille" element={<CountryGuides.VietnamFamille />} />
      <Route path="/guides/photo-vietnam" element={<CountryGuides.PhotoVietnam />} />
      <Route path="/guides/guide-complet-thailande" element={<CountryGuides.GuideCompletThailande />} />
      <Route path="/guides/budget-thailande" element={<CountryGuides.BudgetThailande />} />
      <Route path="/guides/street-food-thailande" element={<CountryGuides.StreetFoodThailande />} />
      <Route path="/guides/transport-thailande" element={<CountryGuides.TransportThailande />} />
      <Route path="/guides/thailande-famille" element={<CountryGuides.ThailandeFamille />} />
      <Route path="/guides/photo-thailande" element={<CountryGuides.PhotoThailande />} />
      <Route path="/guides/guide-complet-cambodge" element={<CountryGuides.GuideCompletCambodge />} />
      <Route path="/guides/budget-cambodge" element={<CountryGuides.BudgetCambodge />} />
      <Route path="/guides/street-food-cambodge" element={<CountryGuides.StreetFoodCambodge />} />
      <Route path="/guides/transport-cambodge" element={<CountryGuides.TransportCambodge />} />
      <Route path="/guides/guide-complet-laos" element={<CountryGuides.GuideCompletLaos />} />
      <Route path="/guides/budget-laos" element={<CountryGuides.BudgetLaos />} />
      <Route path="/guides/transport-laos" element={<CountryGuides.TransportLaos />} />
      <Route path="/guides/guide-complet-indonesie" element={<CountryGuides.GuideCompletIndonesie />} />
      <Route path="/guides/budget-indonesie" element={<CountryGuides.BudgetIndonesie />} />
      <Route path="/guides/street-food-indonesie" element={<CountryGuides.StreetFoodIndonesie />} />
      <Route path="/guides/transport-indonesie" element={<CountryGuides.TransportIndonesie />} />
      <Route path="/guides/guide-complet-maroc" element={<CountryGuides.GuideCompletMaroc />} />
      <Route path="/guides/budget-maroc" element={<CountryGuides.BudgetMaroc />} />
      <Route path="/guides/street-food-maroc" element={<CountryGuides.StreetFoodMaroc />} />
      <Route path="/guides/transport-maroc" element={<CountryGuides.TransportMaroc />} />
      <Route path="/guides/guide-complet-portugal" element={<CountryGuides.GuideCompletPortugal />} />
      <Route path="/guides/budget-portugal" element={<CountryGuides.BudgetPortugal />} />
      <Route path="/guides/street-food-portugal" element={<CountryGuides.StreetFoodPortugal />} />
      <Route path="/guides/transport-portugal" element={<CountryGuides.TransportPortugal />} />
      <Route path="/guides/guide-complet-espagne" element={<CountryGuides.GuideCompletEspagne />} />
      <Route path="/guides/budget-espagne" element={<CountryGuides.BudgetEspagne />} />
      <Route path="/guides/street-food-espagne" element={<CountryGuides.StreetFoodEspagne />} />
      <Route path="/guides/transport-espagne" element={<CountryGuides.TransportEspagne />} />
      <Route path="/guides/guide-complet-italie" element={<CountryGuides.GuideCompletItalie />} />
      <Route path="/guides/budget-italie" element={<CountryGuides.BudgetItalie />} />
      <Route path="/guides/street-food-italie" element={<CountryGuides.StreetFoodItalie />} />
      <Route path="/guides/transport-italie" element={<CountryGuides.TransportItalie />} />

      {/* ARTICLES PAR DESTINATION */}
      <Route path="/destinations/vietnam/hanoi" element={<Articles.ArticleHanoi />} />
      <Route path="/destinations/vietnam/baie-d-halong" element={<Articles.ArticleHaLong />} />
      <Route path="/destinations/vietnam/hoi-an" element={<Articles.ArticleHoiAn />} />
      <Route path="/destinations/vietnam/ho-chi-minh" element={<Articles.ArticleHoChiMinh />} />
      <Route path="/destinations/thailande/bangkok" element={<Articles.ArticleBangkok />} />
      <Route path="/destinations/thailande/chiang-mai" element={<Articles.ArticleChiangMai />} />
      <Route path="/destinations/thailande/iles-sud" element={<Articles.ArticleIlesSudThailande />} />
      <Route path="/destinations/indonesie/bali" element={<Articles.ArticleBali />} />
      <Route path="/destinations/indonesie/java" element={<Articles.ArticleJava />} />
      <Route path="/destinations/japon/tokyo" element={<Articles.ArticleTokyo />} />
      <Route path="/destinations/japon/kyoto" element={<Articles.ArticleKyoto />} />
      <Route path="/destinations/japon/osaka" element={<Articles.ArticleOsaka />} />
      <Route path="/destinations/coree-du-sud/seoul" element={<Articles.ArticleSeoul />} />
      <Route path="/destinations/coree-du-sud/busan" element={<Articles.ArticleBusan />} />
      <Route path="/destinations/malaisie/kuala-lumpur" element={<Articles.ArticleKualaLumpur />} />
      <Route path="/destinations/malaisie/penang" element={<Articles.ArticlePenang />} />
      <Route path="/destinations/malaisie/borneo" element={<Articles.ArticleBorneo />} />
      <Route path="/destinations/laos/luang-prabang" element={<Articles.ArticleLuangPrabang />} />
      <Route path="/destinations/laos/vang-vieng" element={<Articles.ArticleVangVieng />} />
      <Route path="/destinations/laos/vientiane" element={<Articles.ArticleVientiane />} />
      <Route path="/destinations/cambodge/siem-reap" element={<Articles.ArticleSiemReap />} />
      <Route path="/destinations/cambodge/phnom-penh" element={<Articles.ArticlePhnomPenh />} />
      <Route path="/destinations/cambodge/sihanoukville" element={<Articles.ArticleSihanoukville />} />
      <Route path="/destinations/birmanie/yangon" element={<Articles.ArticleYangon />} />
      <Route path="/destinations/birmanie/bagan" element={<Articles.ArticleBagan />} />
      <Route path="/destinations/birmanie/mandalay" element={<Articles.ArticleMandalay />} />
      <Route path="/destinations/philippines/manille" element={<Articles.ArticleManille />} />
      <Route path="/destinations/philippines/palawan" element={<Articles.ArticlePalawan />} />
      <Route path="/destinations/philippines/boracay" element={<Articles.ArticleBoracay />} />
      <Route path="/destinations/singapour/singapour" element={<Articles.ArticleSingapour />} />
      <Route path="/destinations/brunei/bandar-seri-begawan" element={<Articles.ArticleBrunei />} />
      <Route path="/destinations/timor-oriental/dili" element={<Articles.ArticleTimorOriental />} />
      <Route path="/destinations/france/paris" element={<Articles.ArticleParis />} />
      <Route path="/destinations/france/provence" element={<Articles.ArticleProvence />} />
      <Route path="/destinations/france/alpes" element={<Articles.ArticleAlpes />} />
      <Route path="/destinations/france/lyon" element={<Articles.ArticleLyon />} />
      <Route path="/destinations/france/cote-azur" element={<Articles.ArticleCoteDazur />} />
      <Route path="/destinations/france/alsace" element={<Articles.ArticleAlsace />} />
      <Route path="/destinations/italie/rome" element={<Articles.ArticleRome />} />
      <Route path="/destinations/italie/toscane" element={<Articles.ArticleToscane />} />
      <Route path="/destinations/italie/venise" element={<Articles.ArticleVenise />} />
      <Route path="/destinations/espagne/barcelone" element={<Articles.ArticleBarcelone />} />
      <Route path="/destinations/espagne/madrid" element={<Articles.ArticleMadrid />} />
      <Route path="/destinations/espagne/andalousie" element={<Articles.ArticleAndalousie />} />
      <Route path="/destinations/croatie/dubrovnik" element={<Articles.ArticleDubrovnik />} />
      <Route path="/destinations/croatie/split" element={<Articles.ArticleSplit />} />
      <Route path="/destinations/croatie/plitvice" element={<Articles.ArticlePlitvice />} />
      <Route path="/destinations/grece/athenes" element={<Articles.ArticleAthenes />} />
      <Route path="/destinations/grece/santorin" element={<Articles.ArticleSantorin />} />
      <Route path="/destinations/grece/mykonos" element={<Articles.ArticleMykonos />} />
      <Route path="/destinations/grece/crete" element={<Articles.ArticleCrete />} />
      <Route path="/destinations/portugal/lisbonne" element={<Articles.ArticleLisbonne />} />
      <Route path="/destinations/portugal/porto" element={<Articles.ArticlePorto />} />
      <Route path="/destinations/portugal/algarve" element={<Articles.ArticleAlgarve />} />
      <Route path="/destinations/autriche/vienne" element={<Articles.ArticleVienne />} />
      <Route path="/destinations/autriche/salzbourg" element={<Articles.ArticleSalzbourg />} />
      <Route path="/destinations/autriche/tyrol" element={<Articles.ArticleTyrol />} />
      <Route path="/destinations/norvege/oslo" element={<Articles.ArticleOslo />} />
      <Route path="/destinations/norvege/fjords" element={<Articles.ArticleFjords />} />
      <Route path="/destinations/norvege/bergen" element={<Articles.ArticleBergen />} />
      <Route path="/destinations/irlande/dublin" element={<Articles.ArticleDublin />} />
      <Route path="/destinations/irlande/galway" element={<Articles.ArticleGalway />} />
      <Route path="/destinations/hongrie/budapest" element={<Articles.ArticleBudapest />} />
      <Route path="/destinations/suisse/zurich" element={<Articles.ArticleZurich />} />
      <Route path="/destinations/suisse/geneve" element={<Articles.ArticleGeneve />} />
      <Route path="/destinations/islande/reykjavik" element={<Articles.ArticleIslande />} />
      <Route path="/destinations/maroc/marrakech" element={<Articles.ArticleMarrakech />} />
      <Route path="/destinations/maroc/fes" element={<Articles.ArticleFes />} />
      <Route path="/destinations/maroc/sahara" element={<Articles.ArticleSahara />} />
      <Route path="/destinations/maroc/chefchaouen" element={<Articles.ArticleChefchaouen />} />
      <Route path="/destinations/egypte/le-caire" element={<Articles.ArticleCaire />} />
      <Route path="/destinations/egypte/gizeh" element={<Articles.ArticleGizeh />} />
      <Route path="/destinations/egypte/louxor" element={<Articles.ArticleLuxor />} />
      <Route path="/destinations/egypte/alexandrie" element={<Articles.ArticleAlexandrie />} />
      <Route path="/destinations/kenya/nairobi" element={<Articles.ArticleNairobi />} />
      <Route path="/destinations/kenya/masai-mara" element={<Articles.ArticleMasaiMara />} />
      <Route path="/destinations/tanzanie/zanzibar" element={<Articles.ArticleZanzibar />} />
      <Route path="/destinations/tanzanie/kilimandjaro" element={<Articles.ArticleKilimandjaro />} />
      <Route path="/destinations/afrique-du-sud/cape-town" element={<Articles.ArticleCapeTown />} />
      <Route path="/destinations/madagascar/antananarivo" element={<Articles.ArticleAntananarivo />} />
      <Route path="/destinations/madagascar/allee-baobabs" element={<Articles.ArticleAlleeBaobabs />} />
      <Route path="/destinations/usa/new-york" element={<Articles.ArticleNewYork />} />
      <Route path="/destinations/usa/grand-canyon" element={<Articles.ArticleGrandCanyon />} />
      <Route path="/destinations/usa/las-vegas" element={<Articles.ArticleLasVegas />} />
      <Route path="/destinations/usa/los-angeles" element={<Articles.ArticleLosAngeles />} />
      <Route path="/destinations/usa/san-francisco" element={<Articles.ArticleSanFrancisco />} />
      <Route path="/destinations/canada/banff" element={<Articles.ArticleBanff />} />
      <Route path="/destinations/canada/vancouver" element={<Articles.ArticleVancouver />} />
      <Route path="/destinations/canada/montreal" element={<Articles.ArticleMontreal />} />
      <Route path="/destinations/canada/quebec" element={<Articles.ArticleQuebec />} />
      <Route path="/destinations/canada/toronto" element={<Articles.ArticleToronto />} />
      <Route path="/destinations/mexique/mexico" element={<Articles.ArticleMexico />} />
      <Route path="/destinations/mexique/cancun" element={<Articles.ArticleCancun />} />
      <Route path="/destinations/mexique/oaxaca" element={<Articles.ArticleOaxaca />} />
      <Route path="/destinations/perou/lima" element={<Articles.ArticleLima />} />
      <Route path="/destinations/perou/machu-picchu" element={<Articles.ArticleMachuPicchu />} />
      <Route path="/destinations/perou/arequipa" element={<Articles.ArticleArequipa />} />
      <Route path="/destinations/perou/titicaca" element={<Articles.ArticleTiticaca />} />
      <Route path="/destinations/bresil/rio" element={<Articles.ArticleRio />} />
      <Route path="/destinations/bresil/sao-paulo" element={<Articles.ArticleSaoPaulo />} />
      <Route path="/destinations/bresil/amazonie" element={<Articles.ArticleAmazonie />} />
      <Route path="/destinations/bresil/salvador" element={<Articles.ArticleSalvador />} />
      <Route path="/destinations/argentine/buenos-aires" element={<Articles.ArticleBuenosAires />} />
      <Route path="/destinations/argentine/mendoza" element={<Articles.ArticleMendoza />} />
      <Route path="/destinations/argentine/patagonie" element={<Articles.ArticlePatagonie />} />
      <Route path="/destinations/argentine/iguazu" element={<Articles.ArticleIguazu />} />
      <Route path="/destinations/argentine/salta" element={<Articles.ArticleSalta />} />
      <Route path="/destinations/argentine/peninsula-valdes" element={<Articles.ArticlePeninsulaValdes />} />
      <Route path="/destinations/chili/santiago" element={<Articles.ArticleSantiago />} />
      <Route path="/destinations/chili/atacama" element={<Articles.ArticleAtacama />} />
      <Route path="/destinations/chili/torres-del-paine" element={<Articles.ArticleTorresDelPaine />} />
      <Route path="/destinations/colombie/bogota" element={<Articles.ArticleBogota />} />
      <Route path="/destinations/colombie/cartagene" element={<Articles.ArticleCartagene />} />
      <Route path="/destinations/colombie/medellin" element={<Articles.ArticleMedellin />} />

      {/* COMPARATIFS */}
      <Route path="/comparatifs/meilleure-esim-japon" element={<MeilleureEsimJapon />} />
      <Route path="/comparatifs/meilleure-assurance-voyage-japon" element={<MeilleureAssuranceVoyageJapon />} />
      <Route path="/comparatifs/meilleure-valise-cabine" element={<MeilleureValiseCabine />} />
      <Route path="/comparatifs/meilleur-sac-a-dos-cabine" element={<MeilleurSacADosCabine />} />
      <Route path="/comparatifs/meilleur-oreiller-voyage" element={<MeilleurOreillerVoyage />} />
      <Route path="/comparatifs/meilleurs-accessoires-voyage" element={<MeilleursAccessoiresVoyage />} />
      <Route path="/comparatifs/meilleur-equipement-tech-voyage" element={<MeilleurEquipementTechVoyage />} />
      <Route path="/comparatifs/meilleurs-vetements-voyage" element={<MeilleursVetementsVoyage />} />
      <Route path="/comparatifs/meilleur-adaptateur-universel" element={<MeilleurAdaptateurUniversel />} />
      <Route path="/comparatifs/meilleure-batterie-externe-voyage" element={<MeilleureBatterieExterneVoyage />} />
      <Route path="/blog/visa-vietnam-formalites" element={<VisaVietnamFormalites />} />
      <Route path="/blog/applications-indispensables-voyage" element={<ApplicationsIndispensablesVoyage />} />
      <Route path="/comparatifs/meilleure-assurance-voyage" element={<MeilleureAssuranceVoyage />} />
      {/* Redirection permanente de l'ancienne URL */}
      <Route path="/meilleure-assurance-voyage" element={<Navigate to="/comparatifs/meilleure-assurance-voyage" replace />} />
      <Route path="/comparatifs/meilleure-esim-internationale" element={<MeilleureEsimInternationale />} />
      <Route path="/comparatifs/meilleure-carte-bancaire-voyage" element={<MeilleureCarteBancaireVoyage />} />
      <Route path="/comparatifs/meilleur-vpn-voyage" element={<MeilleurVpnVoyage />} />
      <Route path="/comparatifs/meilleure-location-voiture-etranger" element={<MeilleureLocationVoitureEtranger />} />
      <Route path="/blog/erreurs-a-eviter-voyage" element={<ErreursAEviterVoyage />} />

      {/* Recherche */}
      <Route path="/recherche" element={<Recherche />} />

      {/* ROUTE 404 (Doit être la dernière) */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

// --- Composant Principal ---
const App = () => {
  useEffect(() => {
    if (window.parent === window) return;
    let frame = 0;
    const sendHeight = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        window.parent.postMessage({ type: "setHeight", height: document.documentElement.scrollHeight }, "*");
      });
    };
    const observer = new ResizeObserver(sendHeight);
    observer.observe(document.documentElement);
    window.addEventListener("resize", sendHeight);
    sendHeight();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", sendHeight);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Suspense fallback={<LoadingPage />}>
              <AppRoutes />
            </Suspense>
            <CookieConsent />
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
