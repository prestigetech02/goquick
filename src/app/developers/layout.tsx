import { Home2Header } from "@/components/Home2Header";
import { Home2Footer } from "@/components/Home2Footer";

export default function DevelopersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white text-[#0d2412]">
      <Home2Header />
      <div className="pt-[4.5rem]">{children}</div>
      <Home2Footer />
    </div>
  );
}
