// src/pages/_app.tsx hoặc app/layout.tsx
import type { AppProps } from "next/app";
import Head from "next/head";
import type { FC } from "react";
import { AutoConnectProvider } from '../contexts/AutoConnectProvider';
import { NetworkConfigurationProvider } from '../contexts/NetworkConfigurationProvider';
import ConnectProvider from "../contexts/ConnectProvider"; // DÙNG DEFAULT IMPORT
import { AppBar } from "../components/header/AppBar";
import { Footer } from "../components/footer/Footer";
import NotificationList from "../components/notification/Notification";
import AppRouter from "../router"

import "../styles/globals.css";

export default function App() {
  return (
    <div>
      <AutoConnectProvider>
        <NetworkConfigurationProvider>
          <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
            <NotificationList />
            <AppBar />
            <main className="container mx-auto p-6">
              <AppRouter />
            </main>
            <Footer />
          </div>
        </NetworkConfigurationProvider>
      </AutoConnectProvider>
      <script src="assets/libs/preline/preline.js"></script>
      <script src="assets/libs/swiper/swiper-bundle.min.js"></script>
      <script src="assets/libs/gumshoejs/gumshoe.polyfills.min.js"></script>
      <script src="assets/libs/lucide/lucide.min.js"></script>
      <script src="assets/libs/aos/aos.js"></script>
      <script src="assets/js/swiper.js"></script>
      <script src="assets/js/theme.js"></script>

    </div>

  );
}