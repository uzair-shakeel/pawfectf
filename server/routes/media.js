const express = require("express");
const { auth } = require("../middlewares/auth");
const { upload, uploadToCloudinary } = require("../middlewares/uploadMiddleware");

const router = express.Router();

router.post("/", auth, upload.single("file"), uploadToCloudinary, (req, res) => {
  const url = req.file?.cloudinaryUrl;
  if (!url) return res.status(400).json({ message: "Wybierz zdjęcie." });
  res.status(201).json({ url });
});

module.exports = router;
