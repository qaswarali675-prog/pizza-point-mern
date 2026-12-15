import { Leaf, ChefHat, Bike, ShoppingBag } from 'lucide-react';

const features = [
  {
    icon: Leaf,
    title: 'Fresh Ingredients',
    description: 'Prepared with quality ingredients.',
  },
  {
    icon: ChefHat,
    title: 'Freshly Prepared',
    description: 'Delicious food prepared for every order.',
  },
  {
    icon: Bike,
    title: 'Home Delivery',
    description: 'Convenient delivery to your doorstep.',
  },
  {
    icon: ShoppingBag,
    title: 'Easy Ordering',
    description: 'Simple online ordering with Cash on Delivery.',
  },
];

const WhyChooseUs = () => {
  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-heading font-bold mb-3">
            Why <span className="text-primary">Pizza Point</span>?
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            We take pride in every dish we make. Here's what sets us apart.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="text-center p-6 rounded-2xl hover:bg-cream transition-colors duration-300"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <feature.icon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-heading font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
