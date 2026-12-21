import countRating from "@/libs/countRating";
import modifyNumber from "@/libs/modifyNumber";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import StarRatingItems from "./StarRatingItems";

const ProductDetailsReviews = ({ reviews, reviewsLength }) => {
  const averageRating = countRating(reviews);
  return (
    <div className="ltn__shop-details-tab-content-inner">
      <h4 className="title-2">Customer Reviews</h4>
      <div className="product-ratting">
        <ul>
          <StarRatingItems rating={averageRating} />
          <li className="review-total">
            <Link href="#">
              {" "}
              {averageRating ? `${averageRating} / 5 - ` : ""}(
              {modifyNumber(reviewsLength)} Reviews )
            </Link>
          </li>
        </ul>
      </div>
      <hr />
      {/* <!-- comment-area --> */}
      <div className="ltn__comment-area mb-30">
        <div className="ltn__comment-inner">
          <ul>
            {reviewsLength
              ? reviews?.map(
                  ({ author, desc, publishDate, rating }, idx) => (
                    <li key={idx}>
                      <div className="ltn__comment-item clearfix">
                        <div className="ltn__commenter-img">
                          <Image
                            src={author.image}
                            alt="Image"
                            width={1000}
                            height={100}
                          />
                        </div>
                        <div className="ltn__commenter-comment">
                          <h6>
                            <Link href="#">{author.name}</Link>
                          </h6>
                          <div className="product-ratting">
                            <ul>
                              <StarRatingItems rating={rating} />
                            </ul>
                          </div>
                          <p>{desc}</p>
                          <span className="ltn__comment-reply-btn">
                            {publishDate}
                          </span>
                        </div>
                      </div>
                    </li>
                  )
                )
              : ""}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsReviews;
