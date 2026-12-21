import Image from "next/image";

const Features4 = ({ type, mb }) => {
  return (
    <div
      className={`ltn__feature-area  ${type === 2 ? "" : ""}  ${
        mb ? mb : "before-bg-bottom-2"
      } plr--5`}
    >
      <div className="container-fluid">
        <div className="row">
          <div className="col-lg-12">
            <div className="ltn__feature-item-box-wrap ltn__border-between-column white-bg">
              <div className="row">
                <div className="col-xl-3 col-md-6 col-12">
                  <div className="ltn__feature-item ltn__feature-item-8">
                    <div className="ltn__feature-icon">
                      <Image
                        src={"/img/icons/icon-img/11.png"}
                        width={51}
                        height={50}
                        alt="#"
                        priority={false}
                      />
                    </div>
                    <div className="ltn__feature-info">
                      <h4>Certified Organic</h4>
                      <p>
                        Grown without chemical pesticides or fertilisers
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-xl-3 col-md-6 col-12">
                  <div className="ltn__feature-item ltn__feature-item-8">
                    <div className="ltn__feature-icon">
                      <Image
                        src={"/img/icons/icon-img/12.png"}
                        width={51}
                        height={50}
                        alt="#"
                        priority={false}
                      />
                    </div>
                    <div className="ltn__feature-info">
                      <h4>Farm Fresh</h4>
                      <p>Harvested and packed within 24 hours of dispatch</p>
                    </div>
                  </div>
                </div>
                <div className="col-xl-3 col-md-6 col-12">
                  <div className="ltn__feature-item ltn__feature-item-8">
                    <div className="ltn__feature-icon">
                      <Image
                        src={"/img/icons/icon-img/13.png"}
                        width={51}
                        height={50}
                        alt="#"
                        priority={false}
                      />
                    </div>
                    <div className="ltn__feature-info">
                      <h4>Easy Returns</h4>
                      <p>
                        Not happy? Report within 3 days for a refund or replacement
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-xl-3 col-md-6 col-12">
                  <div className="ltn__feature-item ltn__feature-item-8">
                    <div className="ltn__feature-icon">
                      <Image
                        src={"/img/icons/icon-img/14.png"}
                        width={51}
                        height={50}
                        alt="#"
                        priority={false}
                      />
                    </div>
                    <div className="ltn__feature-info">
                      <h4>Free Home Delivery</h4>
                      <p>
                        Free delivery across India on orders over ₹999
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Features4;
