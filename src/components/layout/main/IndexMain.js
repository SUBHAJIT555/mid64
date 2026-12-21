import Features4 from "@/components/sections/features/Features4";
import Hero1 from "@/components/sections/hero-banners/Hero1";
import Offer4 from "@/components/sections/offers/Offer4";
import FeaturedProducts from "@/components/sections/products/FeaturedProducts";
import Products3 from "@/components/sections/products/Products3";
import Testimonials3 from "@/components/sections/testimonils/Testimonials3";

const IndexMain = () => {
  return (
    <main>
      <Hero1 />
      <Offer4 />
      <Products3 isDouble={true} title={"Our Products"} pt={" pt-85"} />
      <FeaturedProducts />
      <Testimonials3 pt="pt-115" />
      <Features4 />
    </main>
  );
};

export default IndexMain;
