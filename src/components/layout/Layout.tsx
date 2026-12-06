import { Outlet } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { MobileQuickBar } from '@/components/layout/MobileQuickBar'
import { PageTransitionLoader } from '@/components/common/PageTransitionLoader'
import { ScrollToTop } from '@/components/common/ScrollToTop'
import { ToastContainer } from '@/components/common/ToastContainer'
import { BackToTopButton } from '@/components/common/BackToTopButton'

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas pb-16 sm:pb-0">
      <ScrollToTop />
      <PageTransitionLoader />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileQuickBar />
      <BackToTopButton />
      <ToastContainer />
    </div>
  )
}
