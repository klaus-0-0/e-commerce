const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const express = require("express");
const router = express.Router();
const isAdmin = require("./verifyAdmin");
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'ddiiq8le7',
  api_key: process.env.CLOUDINARY_API_KEY || '233538955748459',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'XwYfwFVuLY0kP62RwzlN0W6Mr6Y'
});

router.post("/AdminDashboard", isAdmin, async (req, res) => {
  try {
    const itemdata = await prisma.item.findMany({
      orderBy: { createdAt: "desc" }
    });

    if (itemdata.length === 0) {
      return res.status(404).json({ message: "No items found" });
    }

    res.status(200).json({
      message: "Here is all user data",
      items: itemdata,
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/AdminUploadItem", isAdmin, async (req, res) => {
  try {
    const { name, description, price, imgUrl } = req.body;

    
    if (!name || !price) {
      return res.status(400).json({ message: "Name and price are required" });
    }

    const createItem = await prisma.item.create({
      data: {
        name,
        description: description || "",
        price,
        imgUrl: imgUrl || ""
      }
    });

    return res.status(201).json({
      message: "Item created successfully",
      item: createItem
    });
  } catch (error) {
    console.error("Create item error:", error);
    res.status(500).json({ message: "Server issue", error: error.message });
  }
});


router.post("/upload-image", isAdmin, async (req, res) => {
  try {
    const { image } = req.body; 

    if (!image) {
      return res.status(400).json({ message: "Image is required" });
    }

    
    const uploadResult = await cloudinary.uploader.upload(image, {
      folder: "ecommerce-items" 
    });

    res.status(200).json({
      message: "Image uploaded successfully",
      imageUrl: uploadResult.secure_url,
      publicId: uploadResult.public_id
    });
  } catch (error) {
    console.error("Image upload error:", error);
    res.status(500).json({ message: "Image upload failed", error: error.message });
  }
});


router.delete("/item/:id", isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const item = await prisma.item.findUnique({
      where: { id }
    });

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    // cloudinary delete
    if (item.imgUrl && item.imgUrl.includes('cloudinary')) {
      try {
        const urlParts = item.imgUrl.split('/');
        const publicIdWithExtension = urlParts[urlParts.length - 1];
        const publicId = publicIdWithExtension.split('.')[0];

        await cloudinary.uploader.destroy(publicId);
        console.log("Image deleted from Cloudinary:", publicId);
      } catch (cloudinaryError) {
        console.error("Cloudinary delete error:", cloudinaryError);
      }
    }

    await prisma.item.delete({
      where: { id }
    });
    res.status(200).json({ message: "Item deleted successfully" });
  } catch (error) {
    console.error("Delete item error:", error);
    res.status(500).json({ message: "Failed to delete item", error: error.message });
  }
});

module.exports = router;