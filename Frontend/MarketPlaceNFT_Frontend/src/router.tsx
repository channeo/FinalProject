// src/router.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomeView } from './views/home';
import { ToolView } from './views/tool';
import { FeatureView } from './views/feature';
import { OfferView } from './views/offer';
import { FaqView } from './views/faq';
import { ContactView } from './views/contact';
import ProductIndex from "./pages/product/index";
import NFTDetail from "./pages/product/nftDetail";
import type { FC } from 'react';
import { useState } from 'react';
const AppRouter: FC = () => {
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [openTokenMetadata, setOpenTokenMetadata] = useState(false);
  const [openContact, setOpenContact] = useState(false);
  const [openAirdrop, setOpenAirdrop] = useState(false);
  const [openSendTransaction, setOpenSendTransaction] = useState(false);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <HomeView setOpenCreateModal={setOpenCreateModal} />
              <ToolView
                setOpenAirdrop={setOpenAirdrop}
                setOpenContact={setOpenContact}
                setOpenCreateModal={setOpenCreateModal}
                setOpenSendTransaction={setOpenSendTransaction}
                setOpenTokenMetaData={setOpenTokenMetadata}
              />
              <FeatureView
                setOpenAirdrop={setOpenAirdrop}
                setOpenCreateModal={setOpenCreateModal}
                setOpenSendTransaction={setOpenSendTransaction}
                setOpenTokenMetaData={setOpenTokenMetadata}
              />
              <OfferView />
              <FaqView />

              {/* MODAL DYNAMIC */}
              {openContact && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                  <div className="w-full max-w-2xl rounded-2xl bg-slate-900 p-6">
                    <ContactView setOpenContact={setOpenContact} />
                  </div>
                </div>
              )}
              {openAirdrop && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                  <div className="w-full max-w-2xl rounded-2xl bg-slate-900 p-6">
                    <div>Airdrop Mod     al Here</div>
                  </div>
                </div>
              )}
            </>
          }
        />

        <Route path="/product" element={<ProductIndex />} />
        <Route path="/product/:id" element={<NFTDetail />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;