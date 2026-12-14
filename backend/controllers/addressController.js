import Address from "../models/address.js";


// Save Address
export const saveAddress = async (req, res) => {
  try {
    const { userId, fullName, phone, addressLine, city, state, pincode } = req.body;

    if (!userId || !fullName || !phone || !addressLine || !city || !state || !pincode) {
      return res.status(400).json({ message: "All address fields and userId are required" });
    }

    const address = await Address.create({
      userId,
      fullName,
      phone,
      addressLine,
      city,
      state,
      pincode,
    });

    res.status(201).json({ message: "Address saved successfully", address });
  } catch (error) {
    res.status(500).json({ message: "Error saving address", error: error.message });
  }
};

// Get Addresses by User ID
export const getAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(addresses);
  } catch (error) {
    res.status(500).json({ message: "Error fetching addresses", error: error.message });
  }
};
