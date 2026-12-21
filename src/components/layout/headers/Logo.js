"use client";
import BrandLogo from "@/components/shared/brand/BrandLogo";
import { useHeaderContex } from "@/providers/HeaderContex";

const Logo = ({ sticky }) => {
  const { headerStyle, navBg, isHeaderSupport, isTextWhite } =
    useHeaderContex();

  const white =
    (navBg === "secondary" && sticky) || headerStyle === 2 || isTextWhite;

  return (
    <div className={sticky ? "sticky-logo" : "col"}>
      <div
        className={`${
          !isHeaderSupport && (headerStyle === 3 || headerStyle === 5)
            ? ""
            : "site-logo-wrap"
        }`}
        style={{ height: "100%" }}
      >
        <div className="site-logo">
          <BrandLogo white={white} />
        </div>
      </div>
    </div>
  );
};

export default Logo;
