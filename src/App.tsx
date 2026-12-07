import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { LanguageProvider } from '@/context/LanguageContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { StoreDataProvider } from '@/context/StoreDataContext'
import { CartProvider } from '@/context/CartContext'
import { LoyaltyProvider } from '@/context/LoyaltyContext'
import { ToastProvider } from '@/context/ToastContext'
import { Layout } from '@/components/layout/Layout'
import { HomePage } from '@/pages/HomePage'
import { ProductsPage } from '@/pages/ProductsPage'
import { CartPage } from '@/pages/CartPage'
import { AboutPage } from '@/pages/AboutPage'
import { ContactPage } from '@/pages/ContactPage'

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <StoreDataProvider>
            <CartProvider>
              <LoyaltyProvider>
                <BrowserRouter>
                  <Routes>
                    <Route element={<Layout />}>
                      <Route index element={<HomePage />} />
                      <Route path="products" element={<ProductsPage />} />
                      <Route path="cart" element={<CartPage />} />
                      <Route path="about" element={<AboutPage />} />
                      <Route path="contact" element={<ContactPage />} />
                    </Route>
                  </Routes>
                </BrowserRouter>
              </LoyaltyProvider>
            </CartProvider>
          </StoreDataProvider>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}
