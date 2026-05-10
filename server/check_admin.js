const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function checkAdmin() {
  const user = await prisma.user.findUnique({ where: { email: 'admin@traveloop.com' } });
  if (!user) {
    console.log('Admin user does not exist!');
    return;
  }
  
  console.log('Admin user found:', user.email);
  const isMatch = await bcrypt.compare('demo1234', user.passwordHash);
  console.log('Password match for demo1234:', isMatch);
}

checkAdmin()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
