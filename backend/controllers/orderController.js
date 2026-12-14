import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/product.js";

export const placeOrder = async (req, res) => {
  try {
    const { userId, address } = req.body;

    if (!userId || !address) {
      return res.status(400).json({ message: "User ID and delivery address are required" });
    }

    const cart = await Cart.findOne({ userId }).populate("items.productId");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const validItems = cart.items.filter((item) => item.productId !== null);
    if (validItems.length === 0) {
      return res.status(400).json({ message: "Cart items are no longer available" });
    }

    for (const item of validItems) {
      if (typeof item.productId.stock === "number" && item.productId.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${item.productId.title}. Only ${item.productId.stock} left.`,
        });
      }
    }

    const orderItems = validItems.map((item) => ({
      productId: item.productId._id,
      quantity: item.quantity,
      price: item.productId.price,
    }));

    const totalAmount = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      userId,
      items: orderItems,
      address,
      totalAmount,
      paymentMethod: "COD",
    });

    await Promise.all(
      validItems.map((item) =>
        Product.findByIdAndUpdate(item.productId._id, {
          $inc: { stock: -item.quantity },
        })
      )
    );

    await Cart.findOneAndUpdate({ userId }, { items: [] });

    res.status(201).json({
      message: "Order placed successfully",
      orderId: order._id,
    });
  } catch (error) {
    console.error("Place order error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
