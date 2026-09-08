import Header from './components/Header'
import Hero from './components/Hero'
import Categories from './components/Categories'
import DealsStrip from './components/DealsStrip'
import ProductGrid from './components/ProductGrid'
import WhyUs from './components/WhyUs'
import CTASection from './components/CTASection'
import Footer from './components/Footer'
import WhatsAppFloatingButton from './components/WhatsAppFloatingButton'

export default function App() {
  return (
    <div className="min-h-screen">
      <Header />
      <Hero />
      <Categories />
      <DealsStrip />
      <ProductGrid />
      <WhyUs />
      <CTASection />
      <Footer />
      <WhatsAppFloatingButton />
    </div>
  )
}
