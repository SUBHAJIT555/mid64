import HeroPrimary from "@/components/sections/hero-banners/HeroPrimary";
import LegalPage from "@/components/sections/legal/LegalPage";
import Features4 from "@/components/sections/features/Features4";

const LegalMain = ({ doc, path }) => {
  return (
    <main>
      <HeroPrimary title={doc.title} text={doc.title} isCapitalize={false} />
      <LegalPage doc={doc} currentPath={path} />
      <Features4 />
    </main>
  );
};

export default LegalMain;
