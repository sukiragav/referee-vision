
import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router";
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
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return null;
}


interface PageSeoOptions {
  title: string;
  description: string;
  canonical: string;
}

export function usePageSeo({ title, description, canonical }: PageSeoOptions) {
  useEffect(() => {
    document.title = title;

    let metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.name = "description";
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = description;

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.rel = "canonical";
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonical;
  }, [title, description, canonical]);
}

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <ScrollToTopOnRouteChange />
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/referees" element={<Referees />} />
          <Route path="/books" element={<Books />} />
          <Route path="/videos" element={<Videos />} />
          <Route path="/webinars" element={<Webinars />} />
          <Route path="/coaches" element={<Coaches />} />
          <Route path="/vault" element={<Vault />} />
        </Routes>
      </main>
      <SiteFooter />
    </div>
    <ScrollToTopButton />
  </BrowserRouter>
);