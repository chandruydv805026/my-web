import React from 'react';
import { EbookProvider, useEbooks } from './context/EbookContext';
import Navbar from './ebook/Navbar';
import HeroEditorial from './ebook/HeroEditorial';
import LibraryShelf from './ebook/LibraryShelf';
import LegalPages from './ebook/LegalPages';
import Footer from './ebook/Footer';
import BookDetailModal from './ebook/BookDetailModal';
import OtpDownloadModal from './ebook/OtpDownloadModal';
import EbookToast from './ebook/EbookToast';
import AdminEbookStudio from './ebook/AdminEbookStudio';

function RatuFreshLibraryApp() {
  const { currentRoute, isAdminMode } = useEbooks();

  if (isAdminMode) {
    return (
      <>
        <AdminEbookStudio />
        <EbookToast />
      </>
    );
  }

  const isLegalPage = ['/about', '/contact', '/privacy-policy', '/terms'].includes(currentRoute);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#111827] antialiased">
      <Navbar />

      <main className="flex-1">
        {isLegalPage ? (
          <LegalPages />
        ) : (
          <>
            <HeroEditorial />
            <LibraryShelf />
          </>
        )}
      </main>

      <Footer />

      {/* Modals */}
      <BookDetailModal />
      <OtpDownloadModal />
      <EbookToast />
    </div>
  );
}

export default function App() {
  return (
    <EbookProvider>
      <RatuFreshLibraryApp />
    </EbookProvider>
  );
}
