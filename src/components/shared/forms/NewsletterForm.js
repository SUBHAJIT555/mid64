"use client";

import { useState } from "react";
import { postContact } from "@/libs/payment";

/**
 * Newsletter sign-up. Posts to /api/contact.php (type "newsletter"), which emails the
 * subscriber address to the shop owner.
 *   variant "icon": footer arrow button   |   variant "text": "Subscribe" button
 */
const NewsletterForm = ({ variant = "text", formClassName = "" }) => {
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ busy: false, ok: false, message: "" });

  const submit = async (e) => {
    e.preventDefault();
    if (state.busy) return;
    setState({ busy: true, ok: false, message: "" });
    try {
      const { data } = await postContact({ type: "newsletter", email: email.trim() });
      if (data?.success) {
        setEmail("");
        setState({ busy: false, ok: true, message: data.message || "Thank you for subscribing!" });
      } else {
        setState({ busy: false, ok: false, message: data?.error || "Could not subscribe. Please try again." });
      }
    } catch (err) {
      setState({ busy: false, ok: false, message: err instanceof Error ? err.message : "Could not subscribe." });
    }
  };

  return (
    <>
      <form onSubmit={submit} className={formClassName}>
        <input
          type="email"
          name="email"
          placeholder="Email*"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <div className="btn-wrapper">
          {variant === "icon" ? (
            <button className="theme-btn-1 btn" type="submit" disabled={state.busy} aria-label="Subscribe">
              <i className="fas fa-location-arrow"></i>
            </button>
          ) : (
            <button className="theme-btn-1 btn btn-effect-1 text-uppercase" type="submit" disabled={state.busy}>
              {state.busy ? "Please wait..." : "Subscribe"}
            </button>
          )}
        </div>
      </form>
      {state.message && (
        <p className="newsletter-message" role="status" style={{ color: state.ok ? "#c8f08a" : "#ffb4ab" }}>
          {state.message}
        </p>
      )}
    </>
  );
};

export default NewsletterForm;
