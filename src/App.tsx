import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { StoreProvider } from './context/StoreContext';
import { AdminPage } from './pages/AdminPage';
import { BrandsPage } from './pages/BrandsPage';
import { CataloguePage } from './pages/CataloguePage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages';
import { NotFoundPage } from './pages/NotFoundPage';
import { OurStorePage } from './pages/OurStorePage';
import { OurStoryPage } from './pages/OurStoryPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ServicesPage } from './pages/ServicesPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#FCFBF8] text-[#191919]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route
                path="/eyewear"
                element={
                  <CataloguePage
                    collectionSlug="optical-eyewear"
                    pageTitle="Optical Eyewear"
                    metaTitle="Optical Eyewear & Spectacle Frames | Maggo Optics Vikaspuri"
                    metaDescription="Explore men's, women's, unisex, kids', titanium, acetate, rimless, and designer optical frames at Maggo Optics in Vikaspuri, New Delhi."
                  />
                }
              />
              <Route
                path="/sunglasses"
                element={
                  <CataloguePage
                    collectionSlug="sunglasses"
                    pageTitle="Sunglasses"
                    metaTitle="Sunglasses & Polarised Sunwear | Maggo Optics Vikaspuri"
                    metaDescription="Discover polarised, UV-protection, designer, and everyday sunglasses curated at Maggo Optics, Vikaspuri, West Delhi."
                  />
                }
              />
              <Route
                path="/contact-lenses"
                element={
                  <CataloguePage
                    collectionSlug="contact-lenses"
                    pageTitle="Contact Lenses"
                    metaTitle="Contact Lenses | Daily, Monthly & Coloured Lenses — Maggo Optics"
                    metaDescription="Explore daily disposable, monthly, prescription toric, and coloured contact lenses with fitting guidance at Maggo Optics, Vikaspuri."
                  />
                }
              />
              <Route
                path="/optical-lenses"
                element={
                  <CataloguePage
                    collectionSlug="optical-lenses"
                    pageTitle="Optical Lenses"
                    metaTitle="Optical Lenses | Progressive, Photochromic & Blue-Light — Maggo Optics"
                    metaDescription="Single vision, progressive, anti-reflective, photochromic, blue-light-filtering, and high-index lenses tailored at Maggo Optics, Vikaspuri."
                  />
                }
              />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/brands" element={<BrandsPage />} />
              <Route path="/our-story" element={<OurStoryPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/our-store" element={<OurStorePage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
          <FloatingWhatsApp />
        </div>
      </BrowserRouter>
    </StoreProvider>
  );
}
