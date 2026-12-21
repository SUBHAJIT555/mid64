import LegalMain from "@/components/layout/main/LegalMain";
import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import siteConfig from "@/config/site";
import getReturns from "@/data/legal/returns";

export const metadata = {
  title: "Returns, Refunds & Claims Policy",
  description: "How to report damaged, spoiled or incorrect items and how replacements and refunds work.",
};

const Page = () => {
  return (
    <PageWrapper
      isNotHeaderTop={true}
      isHeaderRight={true}
      isTextWhite={true}
      isNavbarAppointmentBtn={true}
    >
      <LegalMain doc={getReturns(siteConfig)} path="/returns-and-claims" />
    </PageWrapper>
  );
};

export default Page;
