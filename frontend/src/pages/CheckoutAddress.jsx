import { useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";

const FIELD_LABELS = {
  fullName: "Full Name",
  phone: "Phone Number",
  addressLine: "Address Line (House No, Street, Area)",
  city: "City",
  state: "State",
  pincode: "Pincode",
};

export default function CheckoutAddress() {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const saveAddress = async (e) => {
    e.preventDefault();

    if (!userId) {
      alert("Please log in to save an address.");
      return;
    }

    try {
      setSaving(true);
      await api.post("/address/add", {
        ...form,
        userId,
      });
      navigate("/checkout");
    } catch (error) {
      console.error("Failed to save address:", error);
      alert("Failed to save address. Please check your details and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Delivery Address</h1>

      <form onSubmit={saveAddress}>
        {Object.keys(form).map((key) => (
          <input
            key={key}
            name={key}
            type={key === "phone" ? "tel" : "text"}
            value={form[key]}
            placeholder={FIELD_LABELS[key]}
            onChange={handleChange}
            required
            className="w-full p-2 border border-gray-300 rounded mb-4"
          />
        ))}

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
        >
          {saving ? "Saving..." : "Save Address"}
        </button>
      </form>
    </div>
  );
}
