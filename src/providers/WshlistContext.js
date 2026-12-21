"use client";
import useSweetAlert from "@/hooks/useSweetAlert";
import addItemsToLocalstorage from "@/libs/addItemsToLocalstorage";
import getItemsFromLocalstorage from "@/libs/getItemsFromLocalstorage";
import { createContext, useContext, useEffect, useState } from "react";

const wishlistContext = createContext(null);
const WishlistContextProvider = ({ children }) => {
  const [wishlistStatus, setWishlistStatus] = useState(null);
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const creteAlert = useSweetAlert();
  useEffect(() => {
    const stored = getItemsFromLocalstorage("wishlist");
    setWishlistProducts(Array.isArray(stored) ? stored : []);
  }, []);
  // add  product from localstorage cart
  const addProductToWishlist = (currentProduct) => {
    const { id: currentId, title: currentTitle } = currentProduct;

    const modifyableProduct = wishlistProducts?.find(
      ({ id, title }) => id === currentId && title === currentTitle
    );

    const isAlreadyExist = modifyableProduct ? true : false;

    if (isAlreadyExist) {
      // creteAlert("error", "Failed ! Already exist in wishlist.");
      setWishlistStatus("exist");
    } else {
      let currentProducts = [...wishlistProducts, currentProduct];
      setWishlistProducts(currentProducts);
      addItemsToLocalstorage("wishlist", currentProducts);
      // creteAlert("success", "Success! added to wishlist.");
      setWishlistStatus("added");
    }
  };

  // delete product from localstorage cart
  const deleteProductFromWishlist = (currentId, currentTitle) => {
    const currentProducts = wishlistProducts?.filter(
      ({ id, title }) => id !== currentId || title !== currentTitle
    );
    setWishlistProducts(currentProducts);
    addItemsToLocalstorage("wishlist", currentProducts);
    creteAlert("success", "Success! deleted from wishlist.");
    setWishlistStatus("deleted");
  };
  return (
    <wishlistContext.Provider
      value={{
        wishlistProducts,
        setWishlistProducts,
        addProductToWishlist,
        deleteProductFromWishlist,
        wishlistStatus,
      }}
    >
      {children}
    </wishlistContext.Provider>
  );
};
export const useWishlistContext = () => {
  const value = useContext(wishlistContext);
  return value;
};
export default WishlistContextProvider;
