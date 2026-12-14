import { Link, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import api from "../api/axios";

export default function Navbar() {
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);
  const [userId, setUserId] = useState(() => localStorage.getItem("userId"));

  useEffect(() => {
    const syncAuthAndCart = async () => {
      const currentUserId = localStorage.getItem("userId");
      setUserId(currentUserId);

      if (!currentUserId) {
        setCartCount(0);
        return;
      }

      try {
        const res = await api.get(`/cart/${currentUserId}`);
        const items = res.data?.items || [];
        const total = items.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(total);
      } catch (error) {
        console.error("Failed to fetch cart count:", error);
        setCartCount(0);
      }
    };

    syncAuthAndCart();
    window.addEventListener("cartUpdated", syncAuthAndCart);
    window.addEventListener("authUpdated", syncAuthAndCart);

    return () => {
      window.removeEventListener("cartUpdated", syncAuthAndCart);
      window.removeEventListener("authUpdated", syncAuthAndCart);
    };
  }, []);

  const logout = () => {
    localStorage.clear();
    setUserId(null);
    setCartCount(0);
    navigate("/login");
  };

  return (
    <nav className="flex justify-between p-4 shadow bg-black text-white">
      <Link to="/" className="font-bold text-xl">
        SP Store
      </Link>

      <div className="flex gap-4 items-center">
        <Link to="/cart" className="relative text-xl">
          🛒
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs px-1.5 rounded-full">
              {cartCount}
            </span>
          )}
        </Link>

        {!userId ? (
          <>
            <Link to="/login" className="text-lg">
              Login
            </Link>
            <Link to="/signup" className="text-lg">
              Signup
            </Link>
          </>
        ) : (
          <button onClick={logout} className="text-lg">
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}
