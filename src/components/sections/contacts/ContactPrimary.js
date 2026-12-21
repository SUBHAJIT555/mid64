"use client";

import { useEffect, useState } from "react";
import { postContact } from "@/libs/payment";

const ContactPrimary = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    agree: false,
    message: "",
  });
  const [serviceType, setServiceType] = useState("Select Enquiry Type");
  const [status, setStatus] = useState("");
  // get value from input
  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData({
      ...formData,
      [name]: name === "agree" ? checked : value,
      serviceType,
    });
  };
  // handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("Sending...");
    const enquiry = document.querySelector(
      ".ltn__contact-message-area .nice-select .current"
    )?.innerText;
    try {
      const { data } = await postContact({
        type: "contact",
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: enquiry && enquiry !== "Select Enquiry Type" ? enquiry : "",
        message: formData.message,
      });
      if (data?.success) {
        setStatus("Thanks! Your message has been sent.");
        setFormData({
          name: "",
          email: "",
          phone: "",
          agree: false,
          message: "",
        });
      } else {
        setStatus(`Failed to send: ${data?.error || "please try again."}`);
      }
    } catch (error) {
      setStatus(`Failed to send: ${error?.message || "please try again."}`);
    }
  };
  useEffect(() => {
    let selectCurrent = document.querySelector(".nice-select .current");
    const currentServiceType = selectCurrent?.innerText;
    if (currentServiceType) {
      setServiceType(currentServiceType);
    }
    if (status && selectCurrent) {
      setServiceType("Select Enquiry Type");
      selectCurrent.innerText = "Select Enquiry Type";
    }
  }, [formData.agree, status]);
  return (
    <div className="ltn__contact-message-area mb-90">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="ltn__form-box contact-form-box box-shadow white-bg">
              <h4 className="title-2">Send Us a Message</h4>
              <form id="contact-form" onSubmit={(e) => handleSubmit(e)}>
                <div className="row">
                  <div className="col-md-6">
                    <div className="input-item input-item-name ltn__custom-icon">
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={(e) => handleChange(e)}
                        placeholder="Enter your name"
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="input-item input-item-email ltn__custom-icon">
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={(e) => handleChange(e)}
                        placeholder="Enter email address"
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="input-item">
                      <select name="serviceType" className="nice-select">
                        <option>Select Enquiry Type</option>
                        <option>Product Enquiry</option>
                        <option>Bulk / Wholesale Order</option>
                        <option>Order & Delivery Support</option>
                        <option>Farmer Partnership</option>
                      </select>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="input-item input-item-phone ltn__custom-icon">
                      <input
                        type="text"
                        name="phone"
                        value={formData.phone}
                        onChange={(e) => handleChange(e)}
                        placeholder="Enter phone number"
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="input-item input-item-textarea ltn__custom-icon">
                  <textarea
                    name="message"
                    placeholder="Enter message"
                    value={formData.message}
                    onChange={(e) => handleChange(e)}
                    required
                  />
                </div>
                <p>
                  <label className="input-info-save mb-0">
                    <input
                      type="checkbox"
                      name="agree"
                      onChange={(e) => handleChange(e)}
                      checked={formData.agree}
                    />{" "}
                    I agree to be contacted about my enquiry by phone or email.
                  </label>
                </p>
                <div className="btn-wrapper mt-0">
                  <button
                    className="btn theme-btn-1 btn-effect-1 text-uppercase"
                    type="submit"
                    disabled={!formData.agree}
                  >
                    Send Message
                  </button>
                </div>
                {status ? (
                  <p
                    className="form-messege mb-0 mt-20"
                    style={{
                      color: status?.includes("Failed") ? "red" : "green",
                    }}
                  >
                    {status}
                  </p>
                ) : (
                  ""
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPrimary;
