import countTotalPrice from "@/libs/countTotalPrice";
import modifyAmount from "@/libs/modifyAmount";
import sliceText from "@/libs/sliceText";
import { formatWeight, isWeighed } from "@/libs/weight";
import React from "react";

const CheckoutProduct = ({ product }) => {
  const { title, quantity, grams } = product ? product : {};
  const totalPriceSingle = countTotalPrice(product ? [product] : []);
  const weight = product && isWeighed(product) ? ` (${formatWeight(grams || 1000)})` : "";

  return (
    <tr>
      <td>
        {sliceText(title, 34)}
        {weight} <strong>× {quantity}</strong>
      </td>
      <td>₹{modifyAmount(totalPriceSingle)}</td>
    </tr>
  );
};

export default CheckoutProduct;
