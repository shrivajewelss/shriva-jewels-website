
import React, { Suspense, lazy } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import Wishlist from "./components/Wishlist.jsx";
import GoogleAnalytics from "./components/GoogleAnalytics.jsx";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";

// Eagerly load Home for fastest initial LCP; lazy-load secondary routes
import Home from "./pages/Home.jsx";
const Products = lazy(() => import("./pages/Products.jsx"));
const AboutPage = lazy(() => import("./pages/AboutPage.jsx"));
const CategoryPage = lazy(() => import("./pages/CategoryPage.jsx"));
const ProductPage = lazy(() => import("./pages/ProductPage.jsx"));
const CartPage = lazy(() => import("./pages/CartPage.jsx"));
const BookingSuccess = lazy(() => import("./pages/BookingSuccess.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));

function ScrollManager() {
  const { pathname, hash } = useLocation();

  React.useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <GoogleAnalytics />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-maroon focus:px-4 focus:py-2 focus:text-cream"
      >
        Skip to content
      </a>

      <Header />

      <ScrollManager />

      <main id="main" className="flex-1">
        <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
          <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />

          <Route
            path="/shop"
            element={<Navigate to="/products" replace />}
          />

          <Route path="/about" element={<AboutPage />} />

          <Route
            path="/category/:categorySlug"
            element={<CategoryPage />}
          />

          <Route
            path="/product/:productId"
            element={<ProductPage />}
          />

          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<CartPage />} />

          <Route
            path="/checkout"
            element={<Navigate to="/cart" replace />}
          />

          <Route
            path="/booking-success/:bookingReference"
            element={<BookingSuccess />}
          />

          <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
