import type { Metadata } from "next";
import { Inter, Russo_One, Chakra_Petch } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import { Toaster } from 'react-hot-toast';

// Font setup matching prototype
const inter = Inter({ subsets: ["latin"] });
const russo = Russo_One({ weight: "400", subsets: ["latin"], variable: "--font-russo" });
const chakra = Chakra_Petch({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-chakra" });

export const metadata: Metadata = {
    title: "Rental Platform",
    description: "Premium Game Account Rental",
};

import Providers from "@/components/providers/Providers";

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={`${inter.className} ${russo.variable} ${chakra.variable} bg-gray-50 text-gray-900 min-h-screen flex flex-col`}>
                <Providers>
                    <Navbar />
                    <main className="flex-grow">
                        {children}
                    </main>

                    {/* Simple Footer */}
                    <footer className="bg-[#1C1917] text-gray-500 py-12 border-t border-gray-800 mt-auto">
                        <div className="container mx-auto px-4 text-center">
                            <p className="text-xs mb-4">© 2024 租号平台 版权所有</p>
                            <div className="flex justify-center gap-6 text-2xl">
                                <i className="fab fa-qq hover:text-white transition"></i>
                                <i className="fab fa-weixin hover:text-white transition"></i>
                            </div>
                        </div>
                    </footer>
                    <Toaster position="top-center" toastOptions={{
                        style: {
                            background: '#333',
                            color: '#fff',
                            borderRadius: '10px',
                        },
                        success: {
                            iconTheme: {
                                primary: '#CA8A04',
                                secondary: '#fff',
                            },
                        },
                    }} />
                </Providers>
            </body>
        </html>
    );
}
