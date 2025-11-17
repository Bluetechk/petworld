import FeatureCard from './FeatureCard';
import { useNavigate } from 'react-router-dom';

export default function FeaturesSection() {
  const navigate = useNavigate();

  const handleFeatureClick = (feature: string) => {
    console.log(`${feature} feature clicked`);
  };

  return (
    <div className="bg-gradient-to-b from-white to-gray-50 py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-bold text-gray-900 mb-4">Everything You Need</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Professional tools to share, celebrate, and remember your beloved pets
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard
            type="share"
            title="Share & Celebrate"
            description="Upload your favorite pet memories and share joy with fellow pet lovers"
            buttonText="Upload Your Pet"
            buttonVariant="teal"
            onAction={() => navigate('/upload')}
          />

          <FeatureCard
            type="memorial"
            title="Create Tribute"
            description="Keep their memory blooming forever with beautiful memorial tributes"
            buttonVariant="purple"
            buttonText="Honor Their Memory"
            onAction={() => navigate('/tribute')}
            secondaryAction={{ text: 'View Memories', onAction: () => navigate('/memorials') }}
          />

          <FeatureCard
            type="celebrate"
            title="Dynamic Display"
            description="Perfect for warm rooms - photos cycle beautifully on your screen"
            buttonText="View Collage Display"
            buttonVariant="orange"
            onAction={() => navigate('/display')}
          />

          <FeatureCard
            type="contest"
            title="Contests"
            description="Compete and vote for the cutest pets in our community"
            buttonText="Join Contest"
            buttonVariant="blue"
            onAction={() => handleFeatureClick('contest')}
          />
        </div>
      </div>
    </div>
  );
}
