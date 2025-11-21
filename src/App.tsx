import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Hero from './components/Hero';
import FeaturesSection from './components/FeaturesSection';
import PhotoGallery from './components/PhotoGallery';
import CallToAction from './components/CallToAction';
import ContactUs from './components/ContactUs';
import Footer from './components/Footer';
import UploadPhotos from './components/UploadPhotos';
import CreateTribute from './components/CreateTribute';
import FullGallery from './components/FullGallery';
import MemorialGallery from './components/MemorialGallery';
import DynamicDisplay from './components/DynamicDisplay';
import FloatingElements from './components/FloatingElements';
import PrivacyPolicy from './components/PrivacyPolicy';
import HelpCenter from './components/HelpCenter';
import Contest from './components/Contest';
import ContestVote from './components/ContestVote';
import ContestWinners from './components/ContestWinners';
import ContestJoin from './components/ContestJoin';

function HomePage() {
  return (
      <div className="min-h-screen bg-white relative">
      <FloatingElements />
      <Hero />
      <FeaturesSection />
      <PhotoGallery />
      <CallToAction />
      <ContactUs />
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/upload" element={<UploadPhotos />} />
        <Route path="/tribute" element={<CreateTribute />} />
        <Route path="/gallery" element={<FullGallery />} />
        <Route path="/memorials" element={<MemorialGallery />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/help" element={<HelpCenter />} />
        <Route path="/contest" element={<ContestWinners />} />
        <Route path="/contest/join" element={<ContestJoin />} />
        <Route path="/contest/vote/:id" element={<ContestVote />} />
        <Route path="/contest/manage" element={<Contest />} />
        <Route path="/display" element={<DynamicDisplay />} />
      </Routes>
    </Router>
  );
}

export default App;
