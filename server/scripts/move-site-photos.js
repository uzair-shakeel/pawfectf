require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;

const cloudName = String(process.env.CLOUDINARY_CLOUD_NAME || "").trim();
cloudinary.config({
  cloud_name: cloudName,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_SECRET_KEY,
});

const uploadsDir = path.resolve(__dirname, "../../client2/data/uploads");

function mimeOf(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return "image/png";
  if (bytes[0] === 0x52 && bytes[1] === 0x49) return "image/webp";
  return "";
}

async function main() {
  if (!cloudName || !process.env.CLOUDINARY_API_KEY || !process.env.MONGODB_URI) {
    throw new Error("Cloudinary or Mongo settings are missing");
  }
  const files = fs.readdirSync(uploadsDir).filter((name) => /^[a-f0-9-]{36}$/.test(name));
  const urls = {};
  for (const name of files) {
    const file = path.join(uploadsDir, name);
    const bytes = fs.readFileSync(file);
    const mime = mimeOf(bytes);
    if (!mime) continue;
    const result = await cloudinary.uploader.upload(file, {
      folder: "ojest_uploads",
      public_id: name,
      resource_type: "image",
    });
    urls["/api/uploads/" + name] = result.secure_url;
    console.log("uploaded", name);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  let changed = 0;
  for (const collection of ["pets", "lostfounds"]) {
    const docs = await db.collection(collection).find({ images: { $regex: "/api/uploads/" } }).toArray();
    for (const doc of docs) {
      const images = (doc.images || []).map((item) => urls[item] || item);
      const categorized = Array.isArray(doc.categorizedImages)
        ? doc.categorizedImages.map((item) => ({ ...item, url: urls[item.url] || item.url }))
        : doc.categorizedImages;
      if (JSON.stringify(images) === JSON.stringify(doc.images)) continue;
      await db.collection(collection).updateOne({ _id: doc._id }, { $set: { images, categorizedImages: categorized } });
      changed += 1;
      console.log("updated", collection, String(doc._id), images[0]);
    }
  }
  console.log("done", changed);
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
