"use client";
import ButtonOpenMobileMenu from "@/components/shared/buttons/ButtonOpenMobileMenu";
import { useHeaderContex } from "@/providers/HeaderContex";
import { useWishlistContext } from "@/providers/WshlistContext";
import countDataLength from "@/libs/countDataLength";
import Link from "next/link";
import React from "react";
import HeaderCurrency from "./HeaderCurrency";
import HeaderCartShow from "./HeaderCartShow";

const HeaderRight = () => {
  const { headerStyle } = useHeaderContex();
  const { wishlistProducts } = useWishlistContext();
  const totalWishlistProduct = countDataLength(wishlistProducts);
  return (
    <div
      className={`ltn__header-options  ${
        headerStyle === 3 ? "col" : "ltn__header-options-2"
      }`}
    >
      {headerStyle === 3 ? <HeaderCurrency /> : ""}
      {/* <!-- wishlist --> */}
      <div className="mini-cart-icon">
        <Link href="/wishlist" title="Wishlist" aria-label="Wishlist">
          <span>
            <i className="far fa-heart"></i> <sup>{totalWishlistProduct}</sup>
          </span>
        </Link>
      </div>
      {/* <!-- mini-cart --> */}
      {<HeaderCartShow />}
      {/* <!-- mini-cart --> */}
      {/* <!-- Mobile Menu Button --> */}
      <ButtonOpenMobileMenu />
    </div>
  );
};

export default HeaderRight;
