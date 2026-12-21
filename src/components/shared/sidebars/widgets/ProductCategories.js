"use client";
import makePath from "@/libs/makePath";
import { useCommonContext } from "@/providers/CommonContext";
import Link from "next/link";
import React from "react";

const ProductCategories = () => {
  const { currentPath, category: currentCategory } = useCommonContext();
  const categories = ["Fruits", "Vegetables", "Rice", "Pulses"];
  return (
    <div className="widget ltn__menu-widget">
      <h4 className="ltn__widget-title ltn__widget-title-border">
        Product categories
      </h4>
      <ul>
        <li>
          <Link
            href={currentPath ? currentPath : "/shop"}
            className={!currentCategory ? "active" : ""}
          >
            All Products{" "}
            <span>
              <i className="fas fa-long-arrow-alt-right"></i>
            </span>
          </Link>
        </li>
        {categories?.map((category, idx) => (
          <li key={idx}>
            <Link
              href={`${currentPath ? currentPath : "/shop"}?category=${makePath(
                category
              )}`}
              className={currentCategory === makePath(category) ? "active" : ""}
            >
              {category}{" "}
              <span>
                <i className="fas fa-long-arrow-alt-right"></i>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ProductCategories;
