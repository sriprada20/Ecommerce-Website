import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate, useParams } from "react-router";

const ALLOWED_FIELDS = [
  "title",
  "price",
  "description",
  "category",
  "image",
  "stock",
];

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    price: "",
    description: "",
    category: "",
    image: "",
    stock: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await api.get("/products");
        const product = res.data.find((p) => p._id === id);

        if (product) {
          setForm({
            title: product.title ?? "",
            price: product.price ?? "",
            description: product.description ?? "",
            category: product.category ?? "",
            image: product.image ?? "",
            stock: product.stock ?? "",
          });
        }
      } catch (error) {
        console.error("Failed to load product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      await api.put(`/products/update/${id}`, {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      });
      alert("Product updated!");
      navigate("/admin/products");
    } catch (error) {
      console.error("Failed to update product:", error);
      alert("Failed to update product.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="max-w-lg mx-auto mt-10 p-6">Loading product...</div>;
  }

  return (
    <div className="max-w-lg mx-auto mt-10 bg-white p-6 shadow rounded">
      <h2 className="text-xl font-bold mb-4">Edit Product</h2>

      <form className="space-y-3" onSubmit={handleSubmit}>
        {ALLOWED_FIELDS.map((key) => (
          <input
            key={key}
            name={key}
            type={key === "price" || key === "stock" ? "number" : "text"}
            value={form[key]}
            onChange={handleChange}
            placeholder={key.charAt(0).toUpperCase() + key.slice(1)}
            required
            className="w-full border px-3 py-2 rounded"
          />
        ))}

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition disabled:bg-gray-400"
        >
          {saving ? "Updating..." : "Update Product"}
        </button>
      </form>
    </div>
  );
}
