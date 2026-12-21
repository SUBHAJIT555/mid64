/* eslint-disable jsx-a11y/role-supports-aria-props */
import Image from "next/image";
import Link from "next/link";
import React from "react";

const Faq2 = () => {
  return (
    <div className="ltn__faq-area pt-115 pb-120">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="section-title-area ltn__section-title-2 text-center">
              <h1 className="section-title white-color---">Some Questions</h1>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-lg-6">
            <div className="ltn__faq-inner ltn__faq-inner-2">
              <div id="accordion_2">
                {/* <!-- card --> */}
                <div className="card">
                  <h6
                    className="collapsed ltn__card-title"
                    data-bs-toggle="collapse"
                    data-bs-target="#faq-item-2-1"
                    aria-expanded="false"
                  >
                    How to buy a product?
                  </h6>
                  <div
                    id="faq-item-2-1"
                    className="collapse"
                    data-bs-parent="#accordion_2"
                  >
                    <div className="card-body">
                      <p>
                        Browse the Shop, pick the pack size you want and click Add to Cart. Then open your cart, review the items and proceed to Checkout with your delivery address. Delivery is available across India.
                      </p>
                    </div>
                  </div>
                </div>
                {/* <!-- card --> */}
                <div className="card">
                  <h6
                    className="collapsed ltn__card-title"
                    data-bs-toggle="collapse"
                    data-bs-target="#faq-item-2-2"
                    aria-expanded="false"
                  >
                    How can I get a refund or replacement?
                  </h6>
                  <div
                    id="faq-item-2-2"
                    className="collapse"
                    data-bs-parent="#accordion_2"
                  >
                    <div className="card-body">
                      <p>
                        If any item arrives damaged or not fresh, report it within 3 days of delivery with a photo through the Contact page. We will arrange a free replacement or refund to your original payment method.
                      </p>
                    </div>
                  </div>
                </div>
                {/* <!-- card --> */}
                <div className="card">
                  <h6
                    className="collapsed ltn__card-title"
                    data-bs-toggle="collapse"
                    data-bs-target="#faq-item-2-3"
                    aria-expanded="false"
                  >
                    Are your products really organic?
                  </h6>
                  <div
                    id="faq-item-2-3"
                    className="collapse"
                    data-bs-parent="#accordion_2"
                  >
                    <div className="card-body">
                      <p>
                        Yes. Our fruits, vegetables, rice and pulses are grown on partner farms without synthetic pesticides or chemical fertilisers, following certified organic practices.
                      </p>
                    </div>
                  </div>
                </div>
                {/* <!-- card --> */}
                <div className="card">
                  <h6
                    className="collapsed ltn__card-title"
                    data-bs-toggle="collapse"
                    data-bs-target="#faq-item-2-4"
                    aria-expanded="false"
                  >
                    What are the delivery charges and time?
                  </h6>
                  <div
                    id="faq-item-2-4"
                    className="collapse"
                    data-bs-parent="#accordion_2"
                  >
                    <div className="card-body">
                      <p>
                        Delivery is free on orders over ₹999. Below that a flat ₹50 delivery charge applies. Fresh produce is dispatched within 24 hours and usually reaches you in 2 to 5 days depending on your city.
                      </p>
                    </div>
                  </div>
                </div>
                {/* <!-- card --> */}
                <div className="card">
                  <h6
                    className="collapsed ltn__card-title"
                    data-bs-toggle="collapse"
                    data-bs-target="#faq-item-2-5"
                    aria-expanded="false"
                  >
                    Are my details secured?
                  </h6>
                  <div
                    id="faq-item-2-5"
                    className="collapse"
                    data-bs-parent="#accordion_2"
                  >
                    <div className="card-body">
                      <p>
                        Yes. We only use your name, phone and address to process and deliver your order. We never sell or share your personal details with third parties.
                      </p>
                    </div>
                  </div>
                </div>
</div>
            </div>
          </div>
          <div className="col-lg-6">
            <aside className="sidebar-area ltn__right-sidebar mt-60">
              {/* <!-- Banner Widget --> */}
              <div className="widget ltn__banner-widget">
                <Link href="/shop">
                  <Image
                    style={{ height: "auto" }}
                    src="/img/bg/12.png"
                    alt="Banner Image"
                    width={631}
                    height={500}
                  />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Faq2;
