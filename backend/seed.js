require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Customer = require("./models/Customer");
const Hub = require("./models/Hub");

const SAMPLE_HUBS = [
  { name: "Ahmedabad Central Hub", city: "Ahmedabad", pincode: "380001", isOperational: true },
  { name: "Surat Ring Road Hub", city: "Surat", pincode: "395002", isOperational: true },
  { name: "Vadodara Alkapuri Hub", city: "Vadodara", pincode: "390007", isOperational: true },
  { name: "Rajkot Main Hub", city: "Rajkot", pincode: "360001", isOperational: true },
];

async function seed() {
  await connectDB();

  const existingHubs = await Hub.countDocuments();
  if (existingHubs === 0) {
    await Hub.insertMany(SAMPLE_HUBS);
    console.log("Seeded initial hubs");
  } else {
    console.log(`Hubs already exist (${existingHubs})`);
  }

  const agentEmail = "agent@swiftparcel.com";
  const existingAgent = await Customer.findOne({ email: agentEmail });
  if (!existingAgent) {
    const hashedPassword = await bcrypt.hash("agent123", 10);
    await Customer.create({
      name: "Ravi Agent",
      email: agentEmail,
      password: hashedPassword,
      phone: "9876543210",
      role: "agent",
    });
    console.log("Seeded agent account: agent@swiftparcel.com / agent123");
  } else {
    console.log("Agent account already exists");
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed error:", err.message);
  process.exit(1);
});
