const Admin = require("../models/Admin");

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "Admin";

  if (!email || !password) return;

  const exists = await Admin.findOne({ email });
  if (exists) return;

  await Admin.create({ name, email, password });
  console.log(`Admin account created for ${email}`);
};

module.exports = seedAdmin;
