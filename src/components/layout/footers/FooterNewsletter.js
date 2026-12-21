import NewsletterForm from "@/components/shared/forms/NewsletterForm";

const FooterNewsletter = () => {
  return (
    <div className="col-xl-4 col-md-6 col-sm-12 col-12">
      <div className="footer-widget footer-newsletter-widget">
        <h4 className="footer-title">Newsletter</h4>
        <p>Subscribe to our weekly Newsletter and receive updates via email.</p>
        <div className="footer-newsletter">
          <NewsletterForm variant="icon" />
        </div>
      </div>
    </div>
  );
};

export default FooterNewsletter;
