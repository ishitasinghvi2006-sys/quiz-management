import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Features from "../components/Features";
import Roles from "../components/Roles";
import LeaderboardPreview from "../components/LeaderboardPreview";
import Footer from "../components/Footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <Hero />
      <Features />
      <Roles />
      <LeaderboardPreview />
      <Footer />
    </div>
  );
}
