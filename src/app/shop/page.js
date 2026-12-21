import ShopMain from "@/components/layout/main/ShopMain";
import PageWrapper from "@/components/shared/wrappers/PageWrapper";

export const metadata = { title: "Shop Organic Produce" };

const Shop = () => {
  return (
    <PageWrapper
      isNotHeaderTop={true}
      isHeaderRight={true}
      isTextWhite={true}
      isNavbarAppointmentBtn={true}
    >
      <ShopMain isSidebar="primary" />
    </PageWrapper>
  );
};

export default Shop;
