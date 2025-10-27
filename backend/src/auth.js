require("dotenv").config();
const express = require("express");
const app = express();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const router = express.Router();

const tokenverify = require("./verifyuser");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

app.use(express.json());


router.get("/check", tokenverify, (req, res) => {
  res.status(200).json({ user: req.user });
});

router.post("/Signup", async (req, res) => {
  const { username, email, password, role } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        role: role === "ADMIN" ? "ADMIN" : "USER"
      }
    });

    const token = jwt.sign({ id: newUser.id, role: newUser.role }, process.env.TOKEN, { expiresIn: "1h" });
    return res.status(200).json({
      message: "Signup successful",
      user: { username, email, role: newUser.role },
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const userData = await prisma.user.findUnique({ where: { email } });
    if (!userData) return res.status(404).json({ message: "User not found" });

    const isValid = await bcrypt.compare(password, userData.password);
    if (!isValid) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: userData.id, role: userData.role }, process.env.TOKEN, { expiresIn: "1h" });

    res.status(200).json({
      message: "Login successful",
      user: {
        id: userData.id,
        name: userData.username,
        email: userData.email,
        role: userData.role
      }, token
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server issue" });
  }
});

// Get all available items
router.get("/items", async (req, res) => {
  try {
    console.log("Fetching items...");

    const items = await prisma.item.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        imgUrl: true,
        createdAt: true
      }
    });

    console.log(`Found ${items.length} items`);

    res.status(200).json({
      message: "Items fetched successfully",
      items: items
    });
  } catch (error) {
    console.error("Error fetching items:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Add item to cart
router.post("/cart/add", tokenverify, async (req, res) => {
  try {
    console.log("Adding to cart - User ID:", req.userId);
    console.log("Request body:", req.body);

    const { itemId, quantity  } = req.body;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    if (!itemId) {
      return res.status(400).json({ message: "Item ID is required" });
    }

    // Get or create user's cart
    let cart = await prisma.cart.findUnique({
      where: { userId: userId }
    });

    console.log("Found cart:", cart);

    if (!cart) {
      console.log("Creating new cart for user:", userId);
      cart = await prisma.cart.create({
        data: {
          userId: userId,
          // Remove items array if it's causing issues
        }
      });
      console.log("Created cart:", cart);
    }

    // Check if item exists
    const item = await prisma.item.findUnique({
      where: { id: itemId }
    });

    console.log("Found item:", item);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    if (item.isAvailable === false) {
      return res.status(400).json({ message: "Item is not available" });
    }

    // Check if item already in cart using the correct field names
    const existingCartItem = await prisma.itemsQuantity.findFirst({
      where: {
        cartId: cart.id,
        itemId: itemId
      }
    });

    console.log("Existing cart item:", existingCartItem);

    if (existingCartItem) {
      // Update quantity if already in cart
      console.log("Updating existing cart item quantity");
      const updatedItem = await prisma.itemsQuantity.update({
        where: { id: existingCartItem.id },
        data: { quantity: existingCartItem.quantity + quantity }
      });
      console.log("Updated cart item:", updatedItem);
    } else {
      // Add new item to cart
      console.log("Creating new cart item");
      const newCartItem = await prisma.itemsQuantity.create({
        data: {
          cartId: cart.id,
          itemId: itemId,
          quantity: quantity
        }
      });
      console.log("Created cart item:", newCartItem);
    }

    console.log("Item added to cart successfully");
    res.status(200).json({
      message: "Item added to cart successfully",
      success: true
    });

  } catch (error) {
    console.error("Error adding to cart:", error);
    console.error("Error details:", {
      message: error.message,
      code: error.code,
      meta: error.meta
    });
    res.status(500).json({
      message: "Failed to add item to cart",
      error: error.message
    });
  }
});

// Get cart items
router.get("/cart", tokenverify, async (req, res) => {
  try {
    const userId = req.userId;

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            item: true
          }
        }
      }
    });

    if (!cart) {
      return res.status(200).json({ items: [] });
    }

    res.status(200).json({ items: cart.items });
  } catch (error) {
    console.error("Error fetching cart:", error);
    res.status(500).json({ message: "Failed to fetch cart" });
  }
});

// Update cart item quantity
router.put("/cart/update",tokenverify, async (req, res) => {
  try {
    const { itemId, quantity } = req.body;
    const userId = req.userId;

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: { items: true }
    });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const cartItem = await prisma.itemsQuantity.findFirst({
      where: {
        cartId: cart.id,
        id: itemId
      }
    });

    if (!cartItem) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    await prisma.cartItem.update({
      where: { id: cartItem.id },
      data: { quantity }
    });

    res.status(200).json({ message: "Cart updated successfully" });
  } catch (error) {
    console.error("Error updating cart:", error);
    res.status(500).json({ message: "Failed to update cart" });
  }
});

// Remove item from cart
router.delete("/cart/remove/:itemId", tokenverify, async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.userId;

    const cart = await prisma.cart.findUnique({
      where: { userId }
    });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    await prisma.itemsQuantity.delete({
      where: { id: itemId }
    });

    res.status(200).json({ message: "Item removed from cart" });
  } catch (error) {
    console.error("Error removing from cart:", error);
    res.status(500).json({ message: "Failed to remove item" });
  }
});

module.exports = router;