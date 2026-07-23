import Navbar from "@/components/landing/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import AssistantPreview from "@/components/landing/AssistantPreview";
import CategoriesSection from "@/components/landing/CategoriesSection";
import IssuancesSection from "@/components/landing/IssuancesSection";
import HowItWorks from "@/components/landing/HowItWorks";
import TrustSection from "@/components/landing/TrustSection";
import Footer from "@/components/landing/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <AssistantPreview />
      <CategoriesSection />
      <IssuancesSection />
      <HowItWorks />
      <TrustSection />
      <Footer />
    </div>
  );
};

export default Index;
