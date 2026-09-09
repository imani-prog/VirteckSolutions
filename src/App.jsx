import Header from './components/Header'
import Hero from './components/Hero'
import Categories from './components/Categories'
import DealsStrip from './components/DealsStrip'
import ProductGrid from './components/ProductGrid'
import WhyUs from './components/WhyUs'
import CTASection from './components/CTASection'
import Footer from './components/Footer'
import WhatsAppFloatingButton from './components/WhatsAppFloatingButton'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

function Page({ children, includeFooter = false }) {
  return (
    <div className="min-h-screen">
      <Header />
      <main>{children}</main>
      {includeFooter && <Footer />}
      <WhatsAppFloatingButton />
    </div>
  )
}

function HomePage() {
  return <Page><Hero /></Page>
}

function ShopPage() {
  return <Page includeFooter><Categories /><ProductGrid /></Page>
}

function DealsPage() {
  return <Page includeFooter><DealsStrip /></Page>
}

function WhyPage() {
  return <Page includeFooter><WhyUs /></Page>
}

function ContactPage() {
  return <Page includeFooter><CTASection /></Page>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/deals" element={<DealsPage />} />
        <Route path="/why" element={<WhyPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  )
}
