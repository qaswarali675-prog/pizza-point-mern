import HeroSection from '../components/home/HeroSection';
import FoodCategories from '../components/home/FoodCategories';
import PopularProducts from '../components/home/PopularProducts';
import SpecialDeals from '../components/home/SpecialDeals';
import WhyChooseUs from '../components/home/WhyChooseUs';
import HowToOrder from '../components/home/HowToOrder';
import DeliveryTakeaway from '../components/home/DeliveryTakeaway';
import CallToAction from '../components/home/CallToAction';
import { useMenuData } from '../hooks/useMenuData';

const Home = () => {
  const { categories, products, deals, loading } = useMenuData();

  return (
    <div>
      <HeroSection />
      <FoodCategories categories={categories} />
      <PopularProducts products={products} />
      <SpecialDeals deals={deals} />
      <WhyChooseUs />
      <HowToOrder />
      <DeliveryTakeaway />
      <CallToAction />
      {loading && (
        <div className="fixed bottom-4 right-4 bg-white shadow-card rounded-lg px-4 py-2 text-sm text-gray-600 z-50">
          Loading menu data...
        </div>
      )}
    </div>
  );
};

export default Home;
