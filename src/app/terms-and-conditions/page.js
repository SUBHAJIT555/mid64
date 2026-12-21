import LegalMain from "@/components/layout/main/LegalMain";
import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import siteConfig from "@/config/site";
import getTerms from "@/data/legal/terms";

export const metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions for using the website and buying organic fruits, vegetables, rice and pulses.",
};

const Page = () => {
  return (
    <PageWrapper
      isNotHeaderTop={true}
      isHeaderRight={true}
      isTextWhite={true}
      isNavbarAppointmentBtn={true}
    >
      <LegalMain doc={getTerms(siteConfig)} path="/terms-and-conditions" />
    </PageWrapper>
  );
};

export default Page;
