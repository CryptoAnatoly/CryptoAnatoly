import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding local SQLite dev.db...');

  // Create two mine operators (id is unique; use findFirst then create to be idempotent)
  let kansanshi = await prisma.tenant.findFirst({ where: { name: 'Kansanshi Mining PLC' } });
  if (!kansanshi) {
    kansanshi = await prisma.tenant.create({ data: { name: 'Kansanshi Mining PLC', type: 'MINE_OPERATOR' } });
  }

  let mopani = await prisma.tenant.findFirst({ where: { name: 'Mopani Copper Mines' } });
  if (!mopani) {
    mopani = await prisma.tenant.create({ data: { name: 'Mopani Copper Mines', type: 'MINE_OPERATOR' } });
  }

  // Create 10 SME tenants and supplier profiles with shareholders
  const smeNames = [
    'Copperbelt Catering Ltd',
    'Ndola Security Services',
    'Kabwe Cleaning Co',
    'Kitwe Groundskeepers',
    'ZamLocal Haulage',
    'Lusaka Supplies Ltd',
    'Mufulira Repairs',
    'Chibombo Constructions',
    'Solwezi Logistics',
    'Kasama Traders'
  ];

  for (const name of smeNames) {
    const tenant = await prisma.tenant.create({
      data: { name, type: 'SME' },
    });

    const supplier = await prisma.supplierProfile.create({
      data: {
        tenantId: tenant.id,
        companyName: name,
        registrationNumber: `PACRA-${Math.floor(Math.random() * 900000) + 100000}`,
        tpin: `TPIN${Math.floor(Math.random() * 900000) + 100000}`,
      },
    });

    // Add shareholders: majority zambian for many, mixed for some
    const shareholders = [];
    if (name.includes('Catering') || name.includes('Security') || name.includes('Haulage') || name.includes('Cleaning') || name.includes('Groundskeepers')) {
      // Make them citizen owned
      shareholders.push({ name: `${name} Founder`, percentOwnership: 100, isZambianCitizen: true });
    } else {
      shareholders.push({ name: `${name} Founder`, percentOwnership: 60, isZambianCitizen: true });
      shareholders.push({ name: `${name} Foreign Investor`, percentOwnership: 40, isZambianCitizen: false });
    }

    for (const sh of shareholders) {
      await prisma.shareholder.create({
        data: {
          supplierId: supplier.id,
          name: sh.name,
          percentOwnership: sh.percentOwnership,
          isZambianCitizen: sh.isZambianCitizen,
        },
      });
    }

    // Add a tax clearance valid for many, expired for a couple
    const expiry = name.includes('Kasama') ? new Date('2000-01-01') : new Date(Date.now() + 1000 * 60 * 60 * 24 * 365);
    await prisma.taxClearance.create({
      data: {
        supplierId: supplier.id,
        expiryDate: expiry,
        active: expiry > new Date(),
      },
    });
  }

  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
