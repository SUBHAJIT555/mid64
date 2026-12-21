import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import PaymentMain from "@/components/layout/main/PaymentMain";
import PaymentSuccessView from "@/components/sections/payment/PaymentSuccessView";

export const metadata = { title: "Order Confirmed", robots: { index: false } };

const PaymentSuccess = () => (
  <PageWrapper isNotHeaderTop={true} isHeaderRight={true} isTextWhite={true} isNavbarAppointmentBtn={true}>
    <PaymentMain title="Order Confirmed">
      <PaymentSuccessView />
    </PaymentMain>
  </PageWrapper>
);

export default PaymentSuccess;
