import { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";

export default function Checkout() {
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [cart, setCart] = useState(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Load cart + addresses
  useEffect(() => {
    if (!userId) return;

    const loadCheckoutData = async () => {
      try {
        const [cartRes, addrRes] = await Promise.all([
          api.get(`/cart/${userId}`),
          api.get(`/address/${userId}`),
        ]);

        setCart(cartRes.data);
        setAddresses(addrRes.data);
        if (addrRes.data.length > 0) {
          setSelectedAddress(addrRes.data[0]);
        }
      } catch (error) {
        console.error("Error loading checkout data:", error);
      }
    };

    loadCheckoutData();
  }, [userId]);

  if (!userId) {
    return <div className="max-w-4xl mx-auto p-6">Please log in to checkout.</div>;
  }

  if (!cart) {
    return <div className="max-w-4xl mx-auto p-6">Loading...</div>;
  }

  const total = cart.items.reduce(
    (sum, item) => sum + item.productId.price * item.quantity,
    0
  );

  // Place order + notify navbar to reset cart count
  const placeOrder = async () => {
    if (!selectedAddress) {
      alert("Please select an address");
      return;
    }

    try {
      setPlacingOrder(true);
      const res = await api.post("/order/place", {
        userId,
        address: selectedAddress,
      });

      window.dispatchEvent(new Event("cartUpdated"));
      navigate(`/order-success/${res.data.orderId}`);
    } catch (error) {
      console.error("Order failed:", error);
      alert("Failed to place order. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Checkout</h1>

      {/* Address Selection */}
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-semibold">Select Delivery Address</h2>
        <button
          onClick={() => navigate("/checkout-address")}
          className="text-sm text-blue-600 hover:underline"
        >
          + Add New Address
        </button>
      </div>

      {addresses.length === 0 ? (
        <div className="border p-4 rounded text-gray-600 mb-4">
          No saved addresses found. Please add a delivery address to continue.
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((addr) => (
            <label
              key={addr._id}
              className="block border p-3 rounded cursor-pointer"
            >
              <input
                type="radio"
                name="address"
                checked={selectedAddress?._id === addr._id}
                onChange={() => setSelectedAddress(addr)}
                className="mr-2"
              />
              <strong>{addr.fullName}</strong>
              <p className="text-sm">
                {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
              </p>
              <p className="text-sm">📞 {addr.phone}</p>
            </label>
          ))}
        </div>
      )}

      {/* Order Summary */}
      <h2 className="font-semibold mt-6 mb-2">Order Summary</h2>
      <p className="text-lg font-bold">Total: ₹{total.toFixed(2)}</p>

      <button
        onClick={placeOrder}
        disabled={placingOrder || addresses.length === 0 || cart.items.length === 0}
        className="mt-6 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
      >
        {placingOrder ? "Placing Order..." : "Place Order (COD)"}
      </button>
    </div>
  );
}
