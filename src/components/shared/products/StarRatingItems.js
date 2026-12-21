import Link from "next/link";
import React from "react";

// Renders 5 star <li> items for a rating between 0 and 5 (supports halves).
const StarRatingItems = ({ rating = 0 }) => {
  const rounded = Math.round(rating * 2) / 2;
  return (
    <>
      {[1, 2, 3, 4, 5].map((star) => {
        const icon =
          rounded >= star
            ? "fas fa-star"
            : rounded >= star - 0.5
            ? "fas fa-star-half-alt"
            : "far fa-star";
        return (
          <React.Fragment key={star}>
            <li>
              <Link href="#">
                <i className={icon}></i>
              </Link>
            </li>{" "}
          </React.Fragment>
        );
      })}
    </>
  );
};

export default StarRatingItems;
