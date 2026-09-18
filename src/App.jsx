// src/App.jsx
import Header from './components/Header'
import Hero from './components/Hero'
import ProductGrid from './components/ProductGrid'
import AboutUs from './components/AboutUs'
import CTASection from './components/CTASection'
import Footer from './components/Footer'
import WhatsAppFloatingButton from './components/WhatsAppFloatingButton'
import ProductDetail from './components/ProductDetail'
import PrivacyPolicy from './components/legal/DataNotice'
import TermsConditions from './components/legal/ServiceTerms'
import ReturnsPolicy from './components/legal/RefundsPolicy'
import ComingSoonNotice from './components/ComingSoonNotice'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'

function ScrollToTop() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname, search])

  return null
}

function Page({ children, includeFooter = false }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">{children}</main>
      {includeFooter && <Footer />}
      <WhatsAppFloatingButton />
    </div>
  )
}

function HomePage() {
  return (
    <Page includeFooter>
      <Hero />
      <ProductGrid horizontalFilters />
    </Page>
  )
}

function ShopPage() {
  return (
    <Page includeFooter>
      <ComingSoonNotice />
      <ProductGrid />
    </Page>
  )
}

function DealsPage() {
  return (
    <Page includeFooter>
      <ComingSoonNotice />
      <ProductGrid catalogMode="deals" />
    </Page>
  )
}

function AboutPage() {
  return <Page includeFooter><AboutUs /></Page>
}

function ContactPage() {
  return <Page includeFooter><CTASection /></Page>
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:id" element={<Page includeFooter><ProductDetail /></Page>} />
        <Route path="/deals" element={<DealsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/why" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy-policy" element={<Page includeFooter><PrivacyPolicy /></Page>} />
        <Route path="/terms-and-conditions" element={<Page includeFooter><TermsConditions /></Page>} />
        <Route path="/returns-policy" element={<Page includeFooter><ReturnsPolicy /></Page>} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  )
}