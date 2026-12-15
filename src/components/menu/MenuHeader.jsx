const MenuHeader = () => {
  return (
    <section className="relative bg-dark text-white overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-dark via-dark-light to-primary-dark opacity-95" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 text-center">
        <h1 className="text-4xl lg:text-5xl font-heading font-bold mb-4">
          Explore Our <span className="text-gold">Delicious Menu</span>
        </h1>
        <p className="text-gray-300 text-lg max-w-2xl mx-auto">
          Freshly prepared food, irresistible flavours, and something for every craving.
        </p>
      </div>
    </section>
  );
};

export default MenuHeader;
