import { MousePointerClick, ClipboardList, UtensilsCrossed } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: MousePointerClick,
    title: 'Choose Your Food',
    description: 'Explore the menu and select your favourite items.',
  },
  {
    number: '02',
    icon: ClipboardList,
    title: 'Place Your Order',
    description: 'Customize your food and provide delivery details.',
  },
  {
    number: '03',
    icon: UtensilsCrossed,
    title: 'Enjoy Your Meal',
    description: 'Receive your freshly prepared food at your doorstep.',
  },
];

const HowToOrder = () => {
  return (
    <section className="py-16 lg:py-24 bg-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-heading font-bold mb-3">
            Your Favourite Food in{' '}
            <span className="text-primary">3 Easy Steps</span>
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Ordering your favourite food has never been easier.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step, index) => (
            <div key={index} className="relative text-center">
              {/* Connecting line (desktop) */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 left-[60%] w-[80%] h-0.5 bg-primary/20" />
              )}

              <div className="relative inline-flex flex-col items-center">
                {/* Step number */}
                <div className="relative mb-6">
                  <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center shadow-soft">
                    <step.icon className="w-9 h-9 text-white" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-8 h-8 bg-gold text-dark font-bold text-sm rounded-full flex items-center justify-center shadow-card">
                    {step.number}
                  </span>
                </div>

                <h3 className="font-heading font-semibold text-xl mb-3">{step.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed max-w-xs">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowToOrder;
