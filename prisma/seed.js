const bcrypt = require('bcrypt');
const prisma = require('../src/utils/prismaClient');

async function main() {
  
  const hashedPassword = await bcrypt.hash('password123', 10);
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@kreativainovasi.test' },
    update: {},
    create: {
      email: 'demo@kreativainovasi.test',
      password: hashedPassword,
    },
  });

  const kategoriList = ['Teknologi', 'Pengembangan Diri', 'Fiksi', 'Sains'];
  const categories = {};

  for (const name of kategoriList) {
    categories[name] = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }


  const dummyItems = [
    { judul: 'Clean Code', mulai: '2026-12-01', target: '2026-12-15', rangeHari: 14, categoryId: categories['Teknologi'].id, userId: demoUser.id },
    { judul: 'Deep Work', mulai: '2026-12-06', target: '2026-12-13', rangeHari: 7, categoryId: categories['Pengembangan Diri'].id, userId: demoUser.id },
    { judul: 'Laskar Pelangi', mulai: '2026-12-11', target: '2026-12-21', rangeHari: 10, categoryId: categories['Fiksi'].id, userId: demoUser.id },
    { judul: 'Sapiens', mulai: '2026-12-16', target: '2026-12-30', rangeHari: 14, categoryId: categories['Sains'].id, userId: demoUser.id },
  ];

  await prisma.item.createMany({
    data: dummyItems,
    skipDuplicates: true,
  });

  console.log('Seed selesai: 1 user demo, 4 kategori, dan 4 item berhasil dimasukkan.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });