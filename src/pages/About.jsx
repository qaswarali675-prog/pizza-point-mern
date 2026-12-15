import { Link } from 'react-router';
import { ArrowRight, Heart, Target, Eye, Users, Flame } from 'lucide-react';

const About = () => {
  return (
    <div>
      {/* Hero */}
      <section className="bg-dark text-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-5xl font-heading font-bold mb-4">
            About <span className="text-gold">Pizza Point</span>
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            A story of passion, tradition, and the pursuit of the perfect slice.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl lg:text-4xl font-heading font-bold mb-6">
                Our <span className="text-primary">Story</span>
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Pizza Point was born from a simple love for great food and a dream to
                share that love with our community. What started as a small family
                kitchen has grown into a beloved local restaurant known for its
                authentic flavors and warm hospitality.
              </p>
              <p className="text-gray-600 leading-relaxed mb-6">
                Every pizza that leaves our oven is crafted with care — from our
                hand-kneaded dough to our slow-simmered tomato sauce, made fresh
                every single day. We believe great food brings people together, and
                that's exactly what we do at Pizza Point.
              </p>
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full transition-all duration-200"
              >
                Explore Our Menu
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-primary/10 to-gold/10 rounded-3xl flex items-center justify-center">
                <Flame className="w-32 h-32 text-primary/30" />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-gold text-dark font-bold px-6 py-4 rounded-2xl shadow-card">
                <p className="text-3xl font-heading">10+</p>
                <p className="text-sm">Years of Excellence</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 lg:py-24 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-heading font-bold mb-4">
              Our <span className="text-primary">Values</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              These principles guide everything we do, from ingredient selection to
              customer service.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Heart,
                title: 'Passion',
                description: 'We pour our hearts into every dish we create.',
              },
              {
                icon: Target,
                title: 'Quality',
                description: 'Only the finest ingredients make it to your plate.',
              },
              {
                icon: Eye,
                title: 'Transparency',
                description: 'Honest ingredients, honest flavors, honest service.',
              },
              {
                icon: Users,
                title: 'Community',
                description: 'Building connections through great food.',
              },
            ].map((value, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 text-center shadow-soft hover:shadow-card transition-all duration-300"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <value.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-lg mb-2">{value.title}</h3>
                <p className="text-gray-600 text-sm">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 lg:py-24 bg-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[
              { number: '50+', label: 'Menu Items' },
              { number: '10K+', label: 'Happy Customers' },
              { number: '4.9', label: 'Average Rating' },
              { number: '30min', label: 'Avg Delivery' },
            ].map((stat, index) => (
              <div key={index}>
                <p className="text-4xl lg:text-5xl font-heading font-bold text-gold mb-2">
                  {stat.number}
                </p>
                <p className="text-gray-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-heading font-bold mb-4">
              Meet the <span className="text-primary">Team</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              The passionate people behind every delicious pizza.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'Marco Rossi', role: 'Head Chef', emoji: '👨‍🍳' },
              { name: 'Sarah Chen', role: 'Pizza Master', emoji: '👩‍🍳' },
              { name: 'James Wilson', role: 'Operations Manager', emoji: '👨‍💼' },
            ].map((member, index) => (
              <div
                key={index}
                className="bg-cream rounded-2xl p-8 text-center hover:shadow-card transition-all duration-300"
              >
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">
                  {member.emoji}
                </div>
                <h3 className="font-heading font-semibold text-lg">{member.name}</h3>
                <p className="text-primary font-medium text-sm">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
