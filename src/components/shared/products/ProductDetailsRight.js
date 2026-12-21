"use client";
import controlModal from "@/libs/controlModal";
import countDiscount from "@/libs/countDiscount";
import countRating from "@/libs/countRating";
import makePath from "@/libs/makePath";
import StarRatingItems from "./StarRatingItems";
import modifyAmount from "@/libs/modifyAmount";
import { useCartContext } from "@/providers/CartContext";
import { useWishlistContext } from "@/providers/WshlistContext";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCommonContext } from "@/providers/CommonContext";
import moment from "moment";
import countCommentLength from "@/libs/countCommentLength";
import modifyNumber from "@/libs/modifyNumber";
const ProductDetailsRight = ({ product }) => {
  // destructure current product
  const { id, title, price, reviews, disc, size, color } = product;
  // current Date

  // hooks
  const value = useCommonContext();
  const { addProductToCart } = useCartContext();
  const { addProductToWishlist } = useWishlistContext();
  // dom referance
  const inputRef = useRef(null);
  // states
  const [quantity, setQuantity] = useState(1);
  const [currentColor, setCurrentColor] = useState(color);
  const [currentSize, setCurrentSize] = useState(size?.toLowerCase());
  const [purchaseDate, setPurchaseDate] = useState(null);
  // varriables
  const { type } = value ? value : {};
  const { netPrice } = countDiscount(price, disc);
  const netPriceModified = modifyAmount(netPrice);
  const priceModified = modifyAmount(price);
  const reviewsLength = countCommentLength(reviews);
  const purchaseDateMilliseconds = moment(purchaseDate)?.valueOf();
  const productToSave = {
    ...product,
    color: currentColor,
    size: currentSize,
    quantity,
    purchaseDate: purchaseDateMilliseconds,
  };

  useEffect(() => {
    const currentDate = Date.now();
    const calanderFormat = moment(currentDate).format("YYYY-MM-DD");
    setPurchaseDate(calanderFormat);
    const inputParent = inputRef.current;
    const input = inputParent.querySelector("input");

    setTimeout(() => {
      const increament = inputParent.querySelector(".inc");
      const decreament = inputParent.querySelector(".dec");
      increament.addEventListener("click", () => {
        setQuantity(parseInt(input.value));
      });
      decreament.addEventListener("click", () => {
        setQuantity(parseInt(input.value));
      });
    }, 500);
  }, []);
  return (
    <div className="modal-product-info shop-details-info pl-0" id="details">
      {/* ratings */}
      <div className="product-ratting">
        <ul>
          <StarRatingItems rating={countRating(reviews)} />
          <li className="review-total">
            <Link href="#"> ( {modifyNumber(reviewsLength)} Reviews )</Link>
          </li>
        </ul>
      </div>
      {/* title */}
      <h3>{title}</h3>
      {/* price */}
      <div className="product-price text-nowrap">
        <span>₹{netPriceModified}</span> <del>₹{priceModified}</del>
      </div>
      {/* description */}
      {product?.desc ? <p>{product.desc}</p> : ""}

      {/* category, availability */}
      <div className={`modal-product-meta ltn__product-details-menu-1  `}>
        <ul>
          <li
            onClick={() => {
              !type ? controlModal() : "";
            }}
          >
            <strong>Categories:</strong>{" "}
            <span>
              <Link href={`/shop?category=${makePath(product?.type || "")}`}>
                {product?.type}
              </Link>
            </span>
          </li>
        </ul>
      </div>
      {/* countdown */}

      {/* add to cart */}
      <div className="ltn__product-details-menu-2">
        <ul>
          <li>
            <div className="cart-plus-minus" ref={inputRef}>
              <input
                onChange={(e) =>
                  setQuantity(
                    !parseInt(e.target.value) ? 1 : parseInt(e.target.value)
                  )
                }
                type="text"
                value={quantity}
                name="qtybutton"
                className="cart-plus-minus-box"
              />
            </div>
          </li>{" "}
          <li>
            <Link
              onClick={(e) => {
                e.preventDefault();
                addProductToCart(productToSave);
              }}
              href="#"
              className="theme-btn-1 btn btn-effect-1"
              title="Add to Cart"
              data-bs-toggle="modal"
              data-bs-target="#add_to_cart_modal"
            >
              <i className="fas fa-shopping-cart"></i> <span>ADD TO CART</span>
            </Link>
          </li>
        </ul>
      </div>
      {/* add to wishlist and compare */}
      <div className="ltn__product-details-menu-3">
        <ul>
          <li>
            <Link
              onClick={(e) => {
                e.preventDefault();
                addProductToWishlist(productToSave);
              }}
              href="#"
              className=""
              title="Wishlist"
              data-bs-toggle="modal"
              data-bs-target="#liton_wishlist_modal"
            >
              <i className="far fa-heart"></i> <span>Add to Wishlist</span>
            </Link>
          </li>{" "}
          <li>
            <Link
              href="#"
              className=""
              title="Compare"
              data-bs-toggle="modal"
              data-bs-target="#quick_view_modal"
            >
              <i className="fas fa-exchange-alt"></i> <span>Compare</span>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default ProductDetailsRight;
