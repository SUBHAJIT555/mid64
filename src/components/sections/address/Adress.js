import Link from "next/link";
import siteConfig from "@/config/site";

const ContactBox = ({ icon, title, children }) => (
  <div className="col-lg-4 col-md-6 col-12 mb-30">
    <div className="ltn__contact-address-item ltn__contact-address-item-3 contact-info-box">
      <div className="contact-info-icon">
        <i className={icon}></i>
      </div>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  </div>
);

const Adress = () => {
  const {
    email,
    supportEmail,
    phone,
    phoneHref,
    phone2,
    phone2Href,
    businessHours,
    address,
  } = siteConfig;
  return (
    <div className="ltn__contact-address-area mb-60">
      <div className="container">
        <div className="row justify-content-center">
          <ContactBox icon="icon-mail" title="Email Address">
            <Link href={`mailto:${email}`}>{email}</Link>
            {supportEmail ? (
              <>
                <br />
                <Link href={`mailto:${supportEmail}`}>{supportEmail}</Link>
              </>
            ) : null}
          </ContactBox>
          <ContactBox icon="icon-call" title="Phone Number">
            {phone ? <Link href={phoneHref}>{phone}</Link> : null}
            {phone2 ? (
              <>
                <br />
                <Link href={phone2Href}>{phone2}</Link>
              </>
            ) : null}
            {businessHours ? (
              <>
                <br />
                {businessHours}
              </>
            ) : null}
          </ContactBox>
          <ContactBox icon="icon-placeholder" title="Farm & Office Address">
            {address.line1}
            {address.line1 ? <br /> : null}
            {[address.line2, address.country].filter(Boolean).join(", ")}
          </ContactBox>
        </div>
      </div>
    </div>
  );
};

export default Adress;
