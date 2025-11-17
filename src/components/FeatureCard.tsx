import { Upload, Heart, Users, Award } from 'lucide-react';

type FeatureCardProps = {
  type: 'share' | 'memorial' | 'celebrate' | 'contest';
  title: string;
  description: string;
  buttonText: string;
  buttonVariant: 'teal' | 'purple' | 'orange' | 'blue';
  onAction: () => void;
  secondaryAction?: {
    text: string;
    onAction: () => void;
  };
};

const icons = {
  share: Upload,
  memorial: Heart,
  celebrate: Users,
  contest: Award,
};

const bgColors = {
  share: 'bg-cyan-100',
  memorial: 'bg-purple-100',
  celebrate: 'bg-yellow-100',
  contest: 'bg-blue-100',
};

const buttonStyles = {
  teal: 'bg-teal-500 hover:bg-teal-600 text-white rounded-2xl',
  purple: 'bg-purple-500 hover:bg-purple-600 text-white rounded-2xl',
  orange: 'bg-orange-500 hover:bg-orange-600 text-white rounded-2xl',
  blue: 'bg-blue-500 hover:bg-blue-600 text-white rounded-2xl',
};

const iconBgColors = {
  share: 'bg-teal-500',
  memorial: 'bg-purple-500',
  celebrate: 'bg-orange-400',
  contest: 'bg-blue-500',
};

export default function FeatureCard({
  type,
  title,
  description,
  buttonText,
  buttonVariant,
  onAction,
  secondaryAction,
}: FeatureCardProps) {
  const Icon = icons[type];
  const iconBgColor = iconBgColors[type];
  const bgColor = bgColors[type];
  const buttonClass = buttonStyles[buttonVariant];

  return (
    <div className={`${bgColor} rounded-3xl p-10 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full card-hover scale-in`}>
      <div className={`${iconBgColor} w-16 h-16 mb-8 flex items-center justify-center text-white rounded-2xl glow-animation`}>
        <Icon className="w-8 h-8" strokeWidth={1.5} />
      </div>

      <h3 className="text-2xl font-bold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-700 mb-8 leading-relaxed flex-grow">{description}</p>

      <button
        onClick={onAction}
        className={`w-full ${buttonClass} px-6 py-3 font-semibold transition-all transform hover:scale-105 shadow-md button-lift wiggle-animation`}
      >
        {buttonText}
      </button>

      {secondaryAction && (
        <div className="mt-3 text-center">
          <button
            onClick={secondaryAction.onAction}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            {secondaryAction.text}
          </button>
        </div>
      )}
    </div>
  );
}
