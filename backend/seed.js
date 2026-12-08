require('dotenv').config();
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const seedData = async () => {
  try {
    await connectDB();

    const hubCount = await Hub.countDocuments();
    if (hubCount === 0) {
      await Hub.insertMany([
        { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
        { name: 'Anand Express Hub', city: 'Anand', pincode: '388001', isOperational: true },
        { name: 'Surat South Hub', city: 'Surat', pincode: '395001', isOperational: false },
      ]);
      console.log('Seeded 3 hubs (1 non-operational).');
    } else {
      console.log(`Hubs collection already has ${hubCount} documents.`);
    }

    const agentEmail = 'agent@swiftparcel.in';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('agent123', 10);
      await Customer.create({
        name: 'SwiftParcel Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('Seeded delivery agent account (agent@swiftparcel.in / agent123).');
    }

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seedData();
