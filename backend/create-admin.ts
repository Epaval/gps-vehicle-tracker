import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function createAdmin() {
  const email = 'admin@gpstracker.com';
  const password = 'Admin123!';
  
  const hashedPassword = await bcrypt.hash(password, 10);
  
  const admin = await prisma.user.upsert({
    where: { email },
    update: { role: 'ADMIN' },
    create: {
      email,
      username: 'admin',
      firstName: 'Administrador',
      firstLastName: 'Sistema',
      phone: '+580000000000',
      idNumber: 'ADMIN-001',
      birthDate: new Date('1990-01-01'),
      passwordHash: hashedPassword,
      role: 'ADMIN',
      emailVerified: true,
    },
  });
  
  console.log('✅ Admin creado:', admin.email);
  console.log('🔑 Contraseña:', password);
  
  await prisma.$disconnect();
}

createAdmin().catch(console.error);
