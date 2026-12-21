import Image from "next/image";
import React from "react";
import siteConfig from "@/config/site";

const About5 = ({ pt }) => {
  return (
    <div className={`ltn__about-us-area ${pt ? pt : "pt-120"} pb-120`}>
      <div className="container">
        <div className="row">
          <div className="col-lg-6 align-self-center">
            <div className="about-us-img-wrap about-img-left">
              <Image
                src="/img/others/about-india.jpg"
                alt="About Us Image"
                width={570}
                height={570}
              />
            </div>
          </div>
          <div className="col-lg-6 align-self-center">
            <div className="about-us-info-wrap">
              <div className="section-title-area ltn__section-title-2">
                <h6 className="section-subtitle ltn__secondary-color">
                  About {siteConfig.brandName}
                </h6>
                <h1 className="section-title">
                  Grown Naturally, <br className="d-none d-md-block" /> Delivered
                  Fresh
                </h1>
                <p>
                  We are an organic farming company that grows and sells
                  fruits, vegetables, rice and pulses across India.
                </p>
              </div>
              <p>
                {siteConfig.brandName} works directly with farmers who follow
                chemical-free, sustainable practices. From Ratnagiri mangoes
                and Kashmiri apples to Basmati rice and toor dal, every
                product is harvested fresh, carefully packed and sent from
                our farms straight to your kitchen, with fair prices for
                growers and honest prices for you.
              </p>
              <div className="about-author-info d-flex">
                <div className="author-name-designation  align-self-center mr-30">
                  <h4 className="mb-0">Ramesh Patil</h4>
                  <small>/ Founder, {siteConfig.companyName}</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About5;
