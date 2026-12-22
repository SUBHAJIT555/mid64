"use client";
import useSweetAlert from "@/hooks/useSweetAlert";
import addItemsToLocalstorage from "@/libs/addItemsToLocalstorage";
import getItemsFromLocalstorage from "@/libs/getItemsFromLocalstorage";
import getAllProducts from "@/libs/getAllProducts";
import { sameLine, withWeight } from "@/libs/weight";
import { createContext, useContext, useEffect, useState } from "react";
const cartContext = createContext(null);
const CartContextProvider = ({ children }) => {
  const [cartStatus, setCartStatus] = useState(null);
  const [cartProducts, setCartProducts] = useState([]);
  const creteAlert = useSweetAlert();
  useEffect(() => {
    // Only keep items that still exist in the catalogue (prices always come from it).
    const catalogue = getAllProducts() || [];
    const stored = getItemsFromLocalstorage("cart");
    const valid = (Array.isArray(stored) ? stored : [])
      .map((item) => {
        const product = catalogue.find(
          ({ id, title }) => id === item?.id && title === item?.title
        );
        const quantity = Math.max(1, Math.min(50, parseInt(item?.quantity) || 1));
        return product
          ? withWeight({ ...item, price: product.price, disc: product.disc, sold: product.sold, quantity })
          : null;
      })
      .filter(Boolean);
    setCartProducts(valid);
    if (stored && valid.length !== stored.length) {
      addItemsToLocalstorage("cart", valid);
    }
  }, []);
  // empty the cart (after a successful order)
  const clearCart = () => {
    setCartProducts([]);
    addItemsToLocalstorage("cart", []);
  };
  // add  product = localstorage cart
  const addProductToCart = (product, isDecreament, isTotalQuantity) => {
    // weight-based products always carry a weight (1 kg unless the customer chose one)
    const currentProduct = withWeight(product);

    const modifyableProduct = cartProducts?.find((line) =>
      sameLine(line, currentProduct)
    );
    const previousQuantity = modifyableProduct?.quantity;
    const currentQuantity = currentProduct?.quantity;

    let currentProducts;
    if (isTotalQuantity) {
      currentProducts = cartProducts?.map((product) =>
        sameLine(product, currentProduct) && isTotalQuantity
          ? {
              ...product,
              quantity: currentProduct.quantity,
            }
          : product
      );

      if (previousQuantity < currentQuantity) {
        // creteAlert("success", "Success! Quantity increased.");
        setCartStatus("incresed");
      } else if (previousQuantity > currentQuantity) {
        // creteAlert("success", "Success! Quantity decreased.");
        setCartStatus("decreased");
      }
    } else {
      const isAlreadyExist = modifyableProduct ? true : false;

      if (isAlreadyExist) {
        currentProducts = cartProducts?.map((product) =>
          sameLine(product, currentProduct) && isDecreament
            ? {
                ...product,
                quantity: product.quantity - currentProduct?.quantity,
              }
            : sameLine(product, currentProduct)
            ? {
                ...product,
                quantity: product.quantity + currentProduct?.quantity,
              }
            : product
        );
        if (isDecreament) {
          // creteAlert("success", "Success! Quantity decreased.");
          setCartStatus("decreased");
        } else {
          // creteAlert("success", "Success! Quantity increased.");
          setCartStatus("increased");
        }
      } else {
        currentProducts = [...cartProducts, currentProduct];

        // creteAlert("success", "Success! added to cart.");
        setCartStatus("added");
      }
    }
    setCartProducts(currentProducts);
    addItemsToLocalstorage("cart", currentProducts);
  };

  // delete product = localstorage cart
  const deleteProductFromCart = (currentId, currentTitle, currentGrams) => {
    const target = { id: currentId, title: currentTitle, grams: currentGrams };
    const currentProducts = cartProducts?.filter(
      (line) => !sameLine(line, { ...target, sold: line.sold })
    );
    setCartProducts(currentProducts);
    addItemsToLocalstorage("cart", currentProducts);
    creteAlert("success", "Success! deleted from cart.");
    setCartStatus("deleted");
  };
  return (
    <cartContext.Provider
      value={{
        cartProducts,
        setCartProducts,
        addProductToCart,
        deleteProductFromCart,
        clearCart,
        cartStatus,
      }}
    >
      {children}
    </cartContext.Provider>
  );
};
export const useCartContext = () => {
  const value = useContext(cartContext);
  return value;
};
export default CartContextProvider;
