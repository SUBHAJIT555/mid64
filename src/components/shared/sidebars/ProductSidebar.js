"use client";
import SidebarSearch from "./widgets/SidebarSearch";
import ProductCategories from "./widgets/ProductCategories";
import PriceRange from "./widgets/PriceRange";
import SidebarTopRatedProducs from "./widgets/SidebarTopRatedProducs";

const ProductSidebar = () => {
  return (
    <aside className="sidebar ltn__shop-sidebar ltn__right-sidebar">
      {/* <!-- Category Widget --> */}
      <ProductCategories />

      {/* <!-- Price Filter Widget --> */}
      <PriceRange />

      {/* <!-- Top Rated Product Widget --> */}
      <SidebarTopRatedProducs />

      {/* <!-- Search Widget --> */}
      <SidebarSearch />
    </aside>
  );
};

export default ProductSidebar;
