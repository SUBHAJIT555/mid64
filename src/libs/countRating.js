// Average rating (0-5) of a list of reviews that have a numeric `rating`.
const countRating = (reviews) => {
  const rated = reviews?.filter(({ rating }) => typeof rating === "number");
  if (!rated?.length) return 0;
  const total = rated.reduce((sum, { rating }) => sum + rating, 0);
  return Math.round((total / rated.length) * 10) / 10;
};

export default countRating;
