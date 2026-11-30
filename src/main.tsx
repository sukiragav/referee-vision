
import { createRoot } from "react-dom/client";
import { useEffect, type ReactNode } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router";

import SiteHeader from "./app/components/SiteHeader.tsx";
import SiteFooter from "./app/components/SiteFooter.tsx";
import ScrollToTopButton from "./app/components/ScrollToTopButton.tsx";

import Home from "./app/pages/Home.tsx";
import Referees from "./app/pages/Referees.tsx";
import Books from "./app/pages/Books.tsx";
import Videos from "./app/pages/Videos.tsx";
import Webinars from "./app/pages/Webinars.tsx";
import Coaches from "./app/pages/Coaches.tsx";
import Vault from "./app/pages/Vault.tsx";

import "./styles/index.css";

function ScrollToTopOnRouteChange() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant" as ScrollBehavior,
    });

    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return null;
}

// SEO configuration
interface PageSeoOptions {
  title: string;
  description: string;
  canonical: string;
}

export function usePageSeo({
  title,
  description,
  canonical,
}: PageSeoOptions) {
  useEffect(() => {
    document.title = title;

    // Update or create meta tags
    const setMeta = (
      selector: string,
      attribute: string,
      value: string
    ) => {
      let element = document.querySelector<HTMLMetaElement>(selector);

      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(
          "name",
          selector.includes('property=') ? "" : "description"
        );
        document.head.appendChild(element);
      }

      element.setAttribute(attribute, value);
    };

    // Standard description
    let metaDesc = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );

    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.name = "description";
      document.head.appendChild(metaDesc);
    }

    metaDesc.content = description;

    // Canonical URL
    let canonicalLink = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]'
    );

    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.rel = "canonical";
      document.head.appendChild(canonicalLink);
    }

    canonicalLink.href = canonical;

    // Open Graph metadata
    const setOgTag = (property: string, content: string) => {
      let tag = document.querySelector<HTMLMetaElement>(
        `meta[property="${property}"]`
      );

      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute("property", property);
        document.head.appendChild(tag);
      }

      tag.content = content;
    };

    setOgTag("og:title", title);
    setOgTag("og:description", description);
    setOgTag("og:url", canonical);
  }, [title, description, canonical]);
}

// SEO wrapper for each page
interface SeoPageProps extends PageSeoOptions {
  children: ReactNode;
}

function SeoPage({
  title,
  description,
  canonical,
  children,
}: SeoPageProps) {
  usePageSeo({ title, description, canonical });

  return <>{children}</>;
}

const BASE_URL = "https://www.refereevision.com";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <ScrollToTopOnRouteChange />

    <div className="flex flex-col min-h-screen">
      <SiteHeader />

      <main className="flex-grow">
        <Routes>
          <Route
            path="/"
            element={
              <SeoPage
                title="Basketball Referee Resources, FIBA Rules & Training | Referee Vision"
                description="Referee Vision is your one-stop platform for basketball referees. Explore FIBA basketball rules, official interpretations, referee manuals, training videos, webinars and basketball coaching resources."
                canonical={`${BASE_URL}/`}
              >
                <Home />
              </SeoPage>
            }
          />

          <Route
            path="/referees"
            element={
              <SeoPage
                title="Basketball Referee Training, Mechanics & Rules | Referee Vision"
                description="Master basketball officiating mechanics, protocols, signals, fitness tests, physical and mental training, FIBA licensing, and referee articles."
                canonical={`${BASE_URL}/referees`}
              >
                <Referees />
              </SeoPage>
            }
          />

          <Route
            path="/books"
            element={
              <SeoPage
                title="Basketball Referee Books, FIBA Manuals & Rules | Referee Vision"
                description="Download official FIBA 5x5, 3x3, and Wheelchair basketball rule books, BFI regulations, Level 1–3 referee courses, scoresheets, and equipment manuals."
                canonical={`${BASE_URL}/books`}
              >
                <Books />
              </SeoPage>
            }
          />

          <Route
            path="/videos"
            element={
              <SeoPage
                title="Basketball Referee Training Videos | Referee Vision"
                description="Watch visual explanations of FIBA basketball rules, court mechanics, foul call breakdowns, and real game situation analyses for referees."
                canonical={`${BASE_URL}/videos`}
              >
                <Videos />
              </SeoPage>
            }
          />

          <Route
            path="/webinars"
            element={
              <SeoPage
                title="Basketball Referee Webinars & Online Training | Referee Vision"
                description="Watch webinars and watch recorded training clinics led by experienced FIBA and BFI referee instructors on rule updates and game management."
                canonical={`${BASE_URL}/webinars`}
              >
                <Webinars />
              </SeoPage>
            }
          />

          <Route
            path="/coaches"
            element={
              <SeoPage
                title="Basketball Coaching Resources, Rules & Training | Referee Vision"
                description="Explore dedicated basketball coaching manuals, youth player drills, WABC and FIBA Europe resources, and officiating rule perspectives."
                canonical={`${BASE_URL}/coaches`}
              >
                <Coaches />
              </SeoPage>
            }
          />

          <Route
            path="/vault"
            element={
              <SeoPage
                title="Basketball Referee Resources Vault | Referee Vision"
                description="Browse the Referee Vision Vault—an archive of basketball magazines, historical officiating documents, and rare educational materials."
                canonical={`${BASE_URL}/vault`}
              >
                <Vault />
              </SeoPage>
            }
          />
        </Routes>
      </main>

      <SiteFooter />
    </div>

    <ScrollToTopButton />
  </BrowserRouter>
);
