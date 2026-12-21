import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import PaymentMain from "@/components/layout/main/PaymentMain";
import CheckoutPay from "@/components/sections/payment/CheckoutPay";

export const metadata = { title: "Pay with UPI", robots: { index: false } };

const Pay = () => (
  <PageWrapper isNotHeaderTop={true} isHeaderRight={true} isTextWhite={true} isNavbarAppointmentBtn={true}>
    <PaymentMain title="Pay with UPI">
      <CheckoutPay />
    </PaymentMain>
  </PageWrapper>
);

export default Pay;
