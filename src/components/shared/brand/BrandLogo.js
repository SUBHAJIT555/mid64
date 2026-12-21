import siteConfig from "@/config/site";
import Link from "next/link";

const BrandLogo = ({ white = false, href = "/" }) => {
  const { brandName, companyName, logoUrl } = siteConfig;
  const showCompany = companyName && companyName !== brandName;
  const content = logoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logoUrl} alt={brandName} className="brand-logo-img" />
  ) : (
    <span className={`brand-logo ${white ? "brand-logo--white" : ""}`}>
      <span className="brand-logo-icon">
        <i className="fas fa-leaf"></i>
      </span>
      <span className="brand-logo-words">
        <span className="brand-logo-text">{brandName}</span>
        {showCompany && (
          <span className="brand-logo-by">by {companyName}</span>
        )}
      </span>
    </span>
  );

  return href ? (
    <Link href={href} aria-label={brandName}>
      {content}
    </Link>
  ) : (
    content
  );
};

export default BrandLogo;
