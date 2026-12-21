"use client";
import Link from "next/link";
import { useFooterContex } from "@/providers/FooterContext";
import BrandLogo from "@/components/shared/brand/BrandLogo";
import siteConfig from "@/config/site";

const FooterAbout2 = () => {
  const { footerBg } = useFooterContex();
  const { brandName, address, phone, phoneHref, email } = siteConfig;
  return (
    <div className="col-xl-4 col-md-6 col-sm-6 col-12">
      <div className="footer-widget footer-about-widget">
        <div className="footer-logo mb-10">
          <div className="site-logo">
            <BrandLogo white={footerBg === "dark"} />
          </div>
        </div>
        <p>
          {brandName} grows certified organic fruits, vegetables, rice and
          pulses on partner farms and delivers them fresh across India.
        </p>
        <div className="footer-address">
          <ul>
            {address.full ? (
              <li>
                <div className="footer-address-icon">
                  <i className="icon-placeholder"></i>
                </div>
                <div className="footer-address-info">
                  <p>{address.full}</p>
                </div>
              </li>
            ) : null}
            {phone ? (
              <li>
                <div className="footer-address-icon">
                  <i className="icon-call"></i>
                </div>
                <div className="footer-address-info">
                  <p>
                    <Link href={phoneHref}>{phone}</Link>
                  </p>
                </div>
              </li>
            ) : null}
            {email ? (
              <li>
                <div className="footer-address-icon">
                  <i className="icon-mail"></i>
                </div>
                <div className="footer-address-info">
                  <p>
                    <Link href={`mailto:${email}`}>{email}</Link>
                  </p>
                </div>
              </li>
            ) : null}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FooterAbout2;
