// Formats an amount in Indian digit grouping, e.g. 123456 -> "1,23,456".
// The rupee symbol (₹) is added by the caller.
const modifyAmount = (amount) => {
  const value = Number(amount) || 0;
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
};

export default modifyAmount;
