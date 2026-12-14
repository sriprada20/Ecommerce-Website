import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "../models/Product.js";

dotenv.config();

const products = [
  {
    title: "MacBook Air M4",
    description: "Lightweight 13-inch Apple laptop powered by the M4 chip.",
    price: 99900,
    category: "Laptops",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
    stock: 12,
  },
  {
    title: "Dell XPS 13",
    description: "Premium ultra-portable laptop with a vivid InfinityEdge display.",
    price: 109999,
    category: "Laptops",
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80",
    stock: 8,
  },
  {
    title: "iPhone 16 Pro",
    description: "Apple flagship smartphone with a powerful A18 Pro chip.",
    price: 119900,
    category: "Mobiles",
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80",
    stock: 18,
  },
  {
    title: "Samsung Galaxy S25",
    description: "Premium Android smartphone with advanced Galaxy AI features.",
    price: 84999,
    category: "Mobiles",
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80",
    stock: 15,
  },
  {
    title: "Google Pixel 9 Pro",
    description: "Google flagship phone with a polished camera and AI experience.",
    price: 109999,
    category: "Mobiles",
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
    stock: 10,
  },
  {
    title: "iPad Pro M4",
    description: "Ultra-thin iPad Pro with an M4 chip and tandem OLED display.",
    price: 99900,
    category: "Tablets",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80",
    stock: 14,
  },
  {
    title: "Samsung Galaxy Tab S10",
    description: "Large AMOLED tablet for productivity and entertainment.",
    price: 69999,
    category: "Tablets",
    image: "https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?auto=format&fit=crop&w=800&q=80",
    stock: 9,
  },
  {
    title: "Microsoft Surface Pro",
    description: "Versatile touchscreen laptop and tablet with Windows 11.",
    price: 95999,
    category: "Tablets",
    image: "https://images.unsplash.com/photo-1629131726692-1accd0c53ce0?auto=format&fit=crop&w=800&q=80",
    stock: 7,
  },
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    for (const product of products) {
      await Product.findOneAndUpdate(
        { title: product.title },
        { $set: product },
        { upsert: true, new: true }
      );
    }

    console.log(`Seeded ${products.length} products.`);
  } catch (error) {
    console.error("Product seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
