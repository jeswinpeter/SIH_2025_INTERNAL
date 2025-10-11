import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function setAdminUser() {
  const walletAddress = '0x2a8ACFF1384a2428a40FC96Bf5b6051B12086EC0';
  
  try {
    // First, check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { walletAddress }
    });

    if (existingUser) {
      // Update existing user to ADMIN
      const updatedUser = await prisma.user.update({
        where: { walletAddress },
        data: { 
          userType: 'ADMIN',
          updatedAt: new Date()
        }
      });
      console.log(`✅ Updated existing user to ADMIN:`, updatedUser);
    } else {
      // Create new ADMIN user
      const newUser = await prisma.user.create({
        data: {
          walletAddress,
          userType: 'ADMIN',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });
      console.log(`✅ Created new ADMIN user:`, newUser);
    }

    // Verify the user type
    const verifyUser = await prisma.user.findUnique({
      where: { walletAddress },
      select: {
        id: true,
        walletAddress: true,
        userType: true,
        isActive: true,
        createdAt: true
      }
    });

    console.log(`\n🔍 Verification - User details:`);
    console.log(`   Wallet: ${verifyUser?.walletAddress}`);
    console.log(`   Type: ${verifyUser?.userType}`);
    console.log(`   Active: ${verifyUser?.isActive}`);
    console.log(`   Created: ${verifyUser?.createdAt}`);

  } catch (error) {
    console.error('❌ Error setting admin user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
setAdminUser();