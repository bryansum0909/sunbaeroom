import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Layout untuk area publik (beranda, detail, submit).
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
