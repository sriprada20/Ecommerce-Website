import { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";

export default function Cart() {
  const userId = localStorage.getItem("userId");
  const [cart, setCart] = useState(null);
  const navigate = useNavigate();

  // Initial cart load
  useEffect(() => {
    if (!userId) return;

    const fetchCart = async () => {
      try {
        const res = await api.get(`/cart/${userId}`);
        setCart(res.data);
      } catch (error) {
        console.error("Error loading cart:", error);
      }
    };

    fetchCart();
  }, [userId]);

  // Helper to sync cart state after mutations (remove/update)
  const refreshCart = async (responseData) => {
    if (responseData && responseData.items) {
      setCart(responseData);
    } else {
      const updatedCart = await api.get(`/cart/${userId}`);
      setCart(updatedCart.data);
    }
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const removeItem = async (productId) => {
    try {
      const res = await api.post(`/cart/remove`, { userId, productId });
      await refreshCart(res.data);
    } catch (error) {
      console.error("Error removing item:", error);
    }
  };

  // Update item quantity
  const updateQty = async (productId, quantity) => {
    if (quantity === 0) {
      await removeItem(productId);
      return;
    }

    try {
      const res = await api.post(`/cart/update`, { userId, productId, quantity });
      await refreshCart(res.data);
    } catch (error) {
      console.error("Error updating quantity:", error);
    }
  };

  if (!userId) {
    return <div className="max-w-4xl mx-auto p-6">Please log in to view your cart.</div>;
  }

  if (!cart) {
    return <div className="max-w-4xl mx-auto p-6">Loading...</div>;
  }

  const total = cart.items.reduce(
    (sum, item) => sum + item.productId.price * item.quantity,
    0
  );

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Your Cart</h1>

      {cart.items.length === 0 ? (
        <div>Your cart is empty.</div>
      ) : (
        <div className="space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.productId._id}
              className="flex items-center justify-between p-4 border rounded"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.productId.image}
                  alt={item.productId.title}
                  className="w-16 h-16 object-cover rounded"
                />
                <div>
                  <h2 className="text-lg font-semibold">
                    {item.productId.title}
                  </h2>
                  <p className="text-gray-600">
                    ${item.productId.price.toFixed(2)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    updateQty(item.productId._id, item.quantity - 1)
                  }
                  className="px-2 py-1 bg-gray-200 rounded"
                >
                  -
                </button>
                <span>{item.quantity}</span>
                <button
                  onClick={() =>
                    updateQty(item.productId._id, item.quantity + 1)
                  }
                  className="px-2 py-1 bg-gray-200 rounded"
                >
                  +
                </button>
              </div>
              <div>
                <p className="font-semibold">
                  ${(item.productId.price * item.quantity).toFixed(2)}
                </p>
              </div>
              <button
                onClick={() => removeItem(item.productId._id)}
                className="text-red-500"
              >
                Remove
              </button>
            </div>
          ))}

          <div className="text-right mt-4">
            <h2 className="text-xl font-bold">Total: ${total.toFixed(2)}</h2>
          </div>
          <button
            onClick={() => navigate("/checkout-address")}
            className="w-full bg-blue-500 text-white p-2 rounded"
          >
            Proceed to Checkout
          </button>
        </div>
      )}
    </div>
  );
}
