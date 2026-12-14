import { useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";

export default function AddProduct() {
    const [form , setForm] = useState({
        title: "",
        description: "",
        price: "",
        category: "",
        image: "",
        stock: "",
    });

    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try{
            await api.post("/products/add", form);
            alert("Product added successfully!");
            navigate("/admin/products");
        }catch(err){
            console.error("Error adding product:", err);
        }
    }

    return(
        <div className="max-w-lg mx-auto mt-10 bg-white p-6 shadow rounded">
            <h2 className="text-2xl font-bold mb-6">Add New Product</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
                {
                    Object.keys(form).map((key) => (
                        key === "category" ? (
                            <select
                                key={key}
                                name={key}
                                value={form[key]}
                                onChange={handleChange}
                                required
                                className="w-full p-2 border border-gray-300 rounded"
                            >
                                <option value="">Select category</option>
                                <option value="Laptops">Laptops</option>
                                <option value="Mobiles">Mobiles</option>
                                <option value="Tablets">Tablets</option>
                            </select>
                        ) : (
                            <input
                                key={key}
                                name={key}
                                type={key === "price" || key === "stock" ? "number" : "text"}
                                min={key === "price" || key === "stock" ? "0" : undefined}
                                step={key === "price" ? "0.01" : undefined}
                                value={form[key]}
                                onChange={handleChange}
                                placeholder={key.charAt(0).toUpperCase() + key.slice(1)}
                                required
                                className="w-full p-2 border border-gray-300 rounded"
                            />
                        )
                    ))
                }
                <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600">
                    Add Product
                </button>
            </form>
        </div>
    )
}