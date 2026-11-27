import React from 'react';
import { EbookProvider, useEbooks } from './context/EbookContext';
import Navbar from './ebook/Navbar';
import HeroEditorial from './ebook/HeroEditorial';
import LibraryShelf from './ebook/LibraryShelf';
import GlobalPraiseSection from './ebook/GlobalPraiseSection';
import WhyFreeSection from './ebook/WhyFreeSection';
import NewsletterBanner from './ebook/NewsletterBanner';
import Footer from './ebook/Footer';
import BookDetailModal from './ebook/BookDetailModal';
import InteractiveReaderModal from './ebook/InteractiveReaderModal';
import DownloadPromptModal from './ebook/DownloadPromptModal';
import SavedShelfDrawer from './ebook/SavedShelfDrawer';
import EbookToast from './ebook/EbookToast';
import AdminEbookStudio from './ebook/AdminEbookStudio';

function RatuFreshPressApp() {
  const { isAdminMode } = useEbooks();

  if (isAdminMode) {
    return (
      <>
        <AdminEbookStudio />
        <EbookToast />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0F172A] antialiased">
      <Navbar />

      <main className="flex-1">
        <HeroEditorial />
        <LibraryShelf />
        <WhyFreeSection />
        <GlobalPraiseSection />
        <NewsletterBanner />
      </main>

      <Footer />

      {/* Interactive Modals & Drawers */}
      <BookDetailModal />
      <InteractiveReaderModal />
      <DownloadPromptModal />
      <SavedShelfDrawer />
      <EbookToast />
    </div>
  );
}

export default function App() {
  return (
    <EbookProvider>
      <RatuFreshPressApp />
    </EbookProvider>
  );
}
