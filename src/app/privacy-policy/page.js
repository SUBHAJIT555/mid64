import LegalMain from "@/components/layout/main/LegalMain";
import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import siteConfig from "@/config/site";
import getPrivacy from "@/data/legal/privacy";

export const metadata = {
  title: "Privacy Policy",
  description: "How we collect, use, share and protect your personal data.",
};

const Page = () => {
  return (
    <PageWrapper
      isNotHeaderTop={true}
      isHeaderRight={true}
      isTextWhite={true}
      isNavbarAppointmentBtn={true}
    >
      <LegalMain doc={getPrivacy(siteConfig)} path="/privacy-policy" />
    </PageWrapper>
  );
};

export default Page;
