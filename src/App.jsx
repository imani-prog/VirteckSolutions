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
import AdminLogin from './admin/AdminLogin'
import { AdminForgotPassword, AdminRegister } from './admin/AdminAuthPages'
import AdminLayout from './admin/AdminLayout'
import Dashboard from './admin/Dashboard'
import ProductsPage from './admin/ProductsPage'
import CategoriesPage from './admin/CategoriesPage'
import OrdersPage, { OrderDetailsPage, OrderFormPage } from './admin/OrdersPage'
import FinancePage from './admin/FinancePage'
import CustomersPage, { CustomerDetailsPage } from './admin/CustomersPage'
import MarketingPage from './admin/MarketingPage'
import InventoryPage from './admin/InventoryPage'
import SettingsPage from './admin/SettingsPage'
import AdminTeamPage from './admin/AdminTeamPage'
import AuditLogsPage from './admin/AuditLogsPage'
import AdminProfilePage from './admin/AdminProfilePage'
import { StatusProvider } from './components/status/StatusContext'
import StatusContainer from './components/status/StatusContainer'
import CategoryProductsPage from './admin/CategoryProductsPage'
import ProductDetailsPage from './admin/ProductDetailsModal'
import { ProductFormPage } from './admin/ProductForm'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { AccentProvider } from './accentTheme'
import CartPage from './pages/CartPage'
import { CartProvider } from './store/CartContext'
import { CustomerForgotPasswordPage, CustomerLoginPage, CustomerRegisterPage } from './pages/CustomerAuthPages'
import CustomerProfilePage from './pages/CustomerProfilePage'
import CheckoutPage from './pages/CheckoutPage'
import WishlistPage from './pages/WishlistPage'
import CustomerOrderTrackingPage from './pages/CustomerOrderTrackingPage'
import CustomerLayout from './customer/CustomerLayout'
import CustomerOrdersPage from './customer/CustomerOrdersPage'
import CustomerCatalogPage from './customer/CustomerCatalogPage'
import CustomerHomePage from './customer/CustomerHomePage'
import CustomerProfileSettingsPage from './customer/CustomerProfileSettingsPage'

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
      <AccentProvider>
        <ScrollToTop />
        <CartProvider>
          <StatusProvider>
            <StatusContainer />
            <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:id" element={<Page includeFooter><ProductDetail /></Page>} />
          <Route path="/deals" element={<DealsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/why" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/cart" element={<Page includeFooter><CartPage /></Page>} />
          <Route path="/checkout" element={<Navigate to="/customer/checkout" replace />} />
          <Route path="/customer/login" element={<CustomerLoginPage />} />
          <Route path="/customer/register" element={<CustomerRegisterPage />} />
          <Route path="/customer/forgot-password" element={<CustomerForgotPasswordPage />} />
          <Route path="/customer" element={<CustomerLayout />}>
            <Route index element={<Navigate to="home" replace />} />
            <Route path="home" element={<CustomerHomePage />} />
            <Route path="shop" element={<Navigate to="/customer/home" replace />} />
            <Route path="catalog" element={<CustomerCatalogPage />} />
            <Route path="product/:id" element={<ProductDetail />} />
            <Route path="dashboard" element={<CustomerProfilePage />} />
            <Route path="profile" element={<CustomerProfileSettingsPage />} />
            <Route path="orders" element={<CustomerOrdersPage />} />
            <Route path="orders/:orderId" element={<CustomerOrderTrackingPage />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
          </Route>
          <Route path="/privacy-policy" element={<Page includeFooter><PrivacyPolicy /></Page>} />
          <Route path="/terms-and-conditions" element={<Page includeFooter><TermsConditions /></Page>} />
          <Route path="/returns-policy" element={<Page includeFooter><ReturnsPolicy /></Page>} />
          <Route path="*" element={<HomePage />} />

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/register" element={<AdminRegister />} />
          <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/new" element={<ProductFormPage isNew />} />
            <Route path="products/:productId/edit" element={<ProductFormPage />} />
            <Route path="products/:productId" element={<ProductDetailsPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/new" element={<OrderFormPage isNew />} />
            <Route path="orders/:orderId/edit" element={<OrderFormPage />} />
            <Route path="orders/:orderId" element={<OrderDetailsPage />} />
            <Route path="categories/:categoryId" element={<CategoryProductsPage />} /> {/* NEW */}
            <Route path="finance" element={<FinancePage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="customers/:customerId" element={<CustomerDetailsPage />} />
            <Route path="marketing" element={<MarketingPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="team" element={<AdminTeamPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>
            </Routes>
          </StatusProvider>
        </CartProvider>
      </AccentProvider>
    </BrowserRouter>
  )
}