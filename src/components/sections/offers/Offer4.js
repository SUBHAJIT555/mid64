import Image from "next/image";
import Link from "next/link";
import React from "react";

const banners = [
  {
    title: "Premium Organic",
    title2: "Basmati & Rice",
    text: "Aged, aromatic rice",
    price: "From ₹68 / kg",
    image: "/img/organic/rice-basmati.jpg",
    href: "/shop?category=rice",
    bg: "#edf3e1",
  },
  {
    title: "Fresh Farm",
    title2: "Fruits & Vegetables",
    text: "Up to 20% off",
    price: "From ₹30 / kg",
    image: "/img/organic/fruit-mango.jpg",
    href: "/shop?category=fruits",
    bg: "#f5f5f5",
  },
  {
    title: "Protein Rich",
    title2: "Pulses & Dals",
    text: "Unpolished, chemical free",
    price: "From ₹92 / kg",
    image: "/img/organic/pulse-toor.jpg",
    href: "/shop?category=pulses",
    bg: "#f5f5f5",
  },
];

const BannerCard = ({ banner }) => {
  const { title, title2, text, price, image, href, bg } = banner;
  return (
    <div
      className="ltn__banner-item"
      style={{
        background: bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "20px 20px 20px 24px",
        marginBottom: 0,
        height: "100%",
      }}
    >
      <div style={{ flex: "1 1 55%" }}>
        <h6
          className="ltn__secondary-color text-uppercase"
          style={{ marginBottom: 4 }}
        >
          {price}
        </h6>
        <h2 style={{ fontSize: 20, lineHeight: 1.3, marginBottom: 6 }}>
          <Link href={href}>
            {title} <br />
            <strong>{title2}</strong>
          </Link>
        </h2>
        <p style={{ marginBottom: 12, fontSize: 14 }}>{text}</p>
        <Link
          href={href}
          className="theme-btn-1 btn btn-round offer-banner-btn"
        >
          Shop Now →
        </Link>
      </div>
      <div style={{ flex: "0 0 40%", maxWidth: 150 }}>
        <Image
          src={image}
          alt={title2}
          width={300}
          height={300}
          style={{ width: "100%", height: "auto", borderRadius: 10 }}
        />
      </div>
    </div>
  );
};

const Offer4 = ({ mt, mb }) => {
  return (
    <div className={`ltn__banner-area ${mb ? mb : ""}  ${mt ? mt : "mt-80"}`}>
      <div className="container">
        <div className="row justify-content-center">
          {banners.map((banner, idx) => (
            <div className="col-lg-4 col-md-6 col-12 mb-20" key={idx}>
              <BannerCard banner={banner} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Offer4;
