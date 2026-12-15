import { Link } from 'react-router';

const FoodCategories = ({ categories = [] }) => {
  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-heading font-bold mb-3">
            Explore Our <span className="text-primary">Menu</span>
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Find your favourite food and satisfy every craving.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-6">
          {categories.map((category) => (
            <Link
              key={category.id || category.slug || category._id}
              to={category.link || `/menu?category=${category.slug}`}
              className="group relative overflow-hidden rounded-2xl shadow-soft hover:shadow-card transition-all duration-300"
            >
              <div className="aspect-square relative overflow-hidden">
                <img
                  src={category.image}
                  alt={category.alt}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-center">
                  <h3 className="font-heading font-semibold text-white text-sm lg:text-base">
                    {category.name}
                  </h3>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FoodCategories;
