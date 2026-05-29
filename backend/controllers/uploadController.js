// @route POST /api/upload
const uploadImage = async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No image file uploaded");
  }

  const baseUrl =
    process.env.API_BASE_URL ||
    `${req.protocol}://${req.get("host")}`;

  const imageUrl = `${baseUrl}/uploads/${req.file.filename}`;

  res.status(200).json({
    success: true,
    data: {
      filename: req.file.filename,
      url: imageUrl,
    },
  });
};

module.exports = { uploadImage };
