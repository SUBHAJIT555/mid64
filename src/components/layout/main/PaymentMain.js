import HeroPrimary from "@/components/sections/hero-banners/HeroPrimary";

const PaymentMain = ({ title, children }) => {
  return (
    <main>
      <HeroPrimary title={title} text={title} />
      <div className="pay-area mb-105">
        <div className="container">{children}</div>
      </div>
    </main>
  );
};

export default PaymentMain;
