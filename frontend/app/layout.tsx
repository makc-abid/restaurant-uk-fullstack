import "./globals.css";
import { CartProvider } from "../components/cartStore";
import { Navbar } from "../components/Navbar";
import { Providers } from "../components/Providers";

export const metadata = {
  title: "TasteBite | UK Restaurant",
  description: "Modern restaurant ordering website",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen text-zinc-100">
  <div className="relative z-10">
    <Providers>
      <CartProvider>
        <Navbar />
        {children}
      </CartProvider>
    </Providers>
  </div>
</body>
    </html>
  );
}
