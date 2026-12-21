import React from "react";
import NewsletterForm from "@/components/shared/forms/NewsletterForm";

const CallToAction1 = () => {
  return (
    <div
      className="ltn__newsletter-area section-bg-1 bg-overlay-black-90 pt-110 pb-90 bg-image"
      data-bs-bg="/img/bg/2.jpg"
    >
      <div className="container">
        <div className="row">
          <div className="col-lg-8 offset-lg-2">
            <div className="ltn__newsletter-inner text-center">
              <h1 className="white-color">Get Fresh Harvest Updates</h1>
              <p className="white-color">
                Subscribe to hear about seasonal harvests, new organic <br /> arrivals
                and exclusive offers on fruits, vegetables, rice and pulses.
              </p>
              <NewsletterForm formClassName="ltn__form-box" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CallToAction1;
