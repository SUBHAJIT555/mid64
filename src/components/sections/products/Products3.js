"use client";
import ProductCardPrimary from "@/components/shared/cards/ProductCardPrimary";
import getAllProducts from "@/libs/getAllProducts";
import Link from "next/link";

const tabs = [
  { id: "liton_tab_3_1", name: "Fruits" },
  { id: "liton_tab_3_2", name: "Vegetables" },
  { id: "liton_tab_3_3", name: "Rice" },
  { id: "liton_tab_3_4", name: "Pulses" },
];

const Products3 = ({
  title,
  desc,
  isSmallTitle,
  subtitle,
  pt,
  type,
  isDouble,
}) => {
  const allProducts = getAllProducts();
  const tabProducts = tabs.map(({ name }) => {
    const items = allProducts?.filter(({ collection }) => collection === name);
    return {
      first: items?.slice(0, 4),
      second: items?.slice(4, 8),
    };
  });

  return (
    <section>
      <div
        className={`ltn__product-tab-area ltn__product-gutter  pb-70 ${
          pt ? pt : "pt-115"
        }`}
      >
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div
                className={`section-title-area  ${
                  type === 2
                    ? ""
                    : isSmallTitle
                    ? "text-center"
                    : "ltn__section-title-2 text-center"
                }`}
              >
                <h1 className="section-title">
                  {title ? title : "Our Products"}
                </h1>
                {desc ? (
                  <p>
                    Farm fresh organic fruits, vegetables, rice and pulses
                    delivered across India.
                  </p>
                ) : (
                  ""
                )}
              </div>
              <div
                className={`ltn__tab-menu ltn__tab-menu-2 ${
                  type === 2 ? "ltn__tab-menu-top-right" : ""
                }  text-uppercase text-center`}
              >
                <div className="nav">
                  {tabs.map(({ id, name }, idx) => (
                    <Link
                      key={id}
                      className={idx === 0 ? "active show" : ""}
                      data-bs-toggle="tab"
                      href={`#${id}`}
                    >
                      {name}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="tab-content">
                {tabs.map(({ id }, tabIdx) => (
                  <div
                    key={id}
                    className={`tab-pane fade ${
                      tabIdx === 0 ? "active show" : ""
                    }`}
                    id={id}
                  >
                    <div className="ltn__product-tab-content-inner">
                      <div className="row ltn__tab-product-slider-one-active slick-arrow-1">
                        {/* <!-- ltn__product-item --> */}
                        {tabProducts[tabIdx].first?.map((product, idx) => (
                          <div className="col-lg-12" key={idx}>
                            <ProductCardPrimary product={product} />
                            {isDouble && tabProducts[tabIdx].second[idx] ? (
                              <ProductCardPrimary
                                product={tabProducts[tabIdx].second[idx]}
                              />
                            ) : (
                              ""
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Products3;
