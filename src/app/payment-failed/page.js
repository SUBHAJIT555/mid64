import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import PaymentMain from "@/components/layout/main/PaymentMain";
import PaymentFailedView from "@/components/sections/payment/PaymentFailedView";

export const metadata = { title: "Payment Not Completed", robots: { index: false } };

const PaymentFailed = () => (
  <PageWrapper isNotHeaderTop={true} isHeaderRight={true} isTextWhite={true} isNavbarAppointmentBtn={true}>
    <PaymentMain title="Payment">
      <PaymentFailedView />
    </PaymentMain>
  </PageWrapper>
);

export default PaymentFailed;
