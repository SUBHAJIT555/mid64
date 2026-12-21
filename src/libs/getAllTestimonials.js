import allTestimonials from "@/../public/fakedata/testimonials.json";

const images = [1, 2, 3, 4, 5].map((n) => `/img/testimonials/t${n}.jpg`);

const getAllTestimonials = () =>
  [...allTestimonials]?.map((testimonial, idx) => ({
    ...testimonial,
    image: images[idx % images.length],
    imageSmall: images[idx % images.length],
  }));

export default getAllTestimonials;
