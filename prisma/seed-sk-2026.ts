import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Menyinkronkan data resmi SK PAW 2025–2030 Karang Taruna Kecamatan Cikancung...");

  // 1. Update LegalDocument
  await prisma.legalDocument.upsert({
    where: { id: "sk-paw-2026" },
    update: {
      skNumber: "01.016/KEP/PKT-KEC-CKC/X/2026",
      title: "Penetapan Pengurus Karang Taruna Kecamatan Cikancung Pergantian Antar Waktu (PAW).",
      period: "2025–2030",
      statusLabel: "Pergantian Antar Waktu (PAW)",
      etapkanDate: "Oktober 2026",
      signatoryName: "Ridwan Nur Rohman",
      signatoryRole: "Ketua Pengurus Karang Taruna Kecamatan Cikancung",
    },
    create: {
      id: "sk-paw-2026",
      skNumber: "01.016/KEP/PKT-KEC-CKC/X/2026",
      title: "Penetapan Pengurus Karang Taruna Kecamatan Cikancung Pergantian Antar Waktu (PAW).",
      period: "2025–2030",
      statusLabel: "Pergantian Antar Waktu (PAW)",
      etapkanDate: "Oktober 2026",
      signatoryName: "Ridwan Nur Rohman",
      signatoryRole: "Ketua Pengurus Karang Taruna Kecamatan Cikancung",
    },
  });

  // 2. Update Chairperson Identity on OrganizationProfile
  await prisma.organizationProfile.updateMany({
    where: { id: "main" },
    data: {
      chairpersonName: "Ridwan Nur Rohman",
      chairpersonTitle: "Ketua Karang Taruna Kecamatan Cikancung (Masa Bakti 2025–2030)",
    },
  });

  // 3. Upsert Official Positions
  const positionsSpec = [
    { name: "Ketua", tierLevel: 1, sortOrder: 1, description: "Ketua Pengurus Karang Taruna Kecamatan Cikancung." },
    { name: "Wakil Ketua I", tierLevel: 2, sortOrder: 2, description: "Wakil Ketua I Pengurus Inti." },
    { name: "Wakil Ketua II", tierLevel: 2, sortOrder: 3, description: "Wakil Ketua II Pengurus Inti." },
    { name: "Wakil Ketua III", tierLevel: 2, sortOrder: 4, description: "Wakil Ketua III Pengurus Inti." },
    { name: "Wakil Ketua IV", tierLevel: 2, sortOrder: 5, description: "Wakil Ketua IV Pengurus Inti." },
    { name: "Sekretaris", tierLevel: 3, sortOrder: 6, description: "Sekretaris Pengurus Inti." },
    { name: "Wakil Sekretaris", tierLevel: 3, sortOrder: 7, description: "Wakil Sekretaris Pengurus Inti." },
    { name: "Bendahara", tierLevel: 3, sortOrder: 8, description: "Bendahara Pengurus Inti." },
    { name: "Wakil Bendahara", tierLevel: 3, sortOrder: 9, description: "Wakil Bendahara Pengurus Inti." },
    { name: "Ketua Bidang", tierLevel: 4, sortOrder: 10, description: "Ketua Bidang Organisasi." },
    { name: "Anggota", tierLevel: 5, sortOrder: 11, description: "Anggota Bidang Organisasi." },
  ];

  const posMap: Record<string, string> = {};
  for (const p of positionsSpec) {
    const rec = await prisma.organizationPosition.upsert({
      where: { name: p.name },
      update: { tierLevel: p.tierLevel, sortOrder: p.sortOrder, description: p.description },
      create: p,
    });
    posMap[p.name] = rec.id;
  }

  // 4. Upsert Official Departments (Pengurus Inti + 10 Bidang A-J)
  const deptsSpec = [
    { name: "Pengurus Inti", sortOrder: 1, description: "Pengurus Inti Karang Taruna Kecamatan Cikancung Masa Bakti 2025–2030." },
    { name: "A. Bidang Organisasi dan Kelembagaan", sortOrder: 2, description: "Bidang Organisasi dan Kelembagaan." },
    { name: "B. Bidang Pendidikan, Penelitian dan Pengembangan", sortOrder: 3, description: "Bidang Pendidikan, Penelitian dan Pengembangan." },
    { name: "C. Bidang Olahraga dan Kesenian", sortOrder: 4, description: "Bidang Olahraga dan Kesenian." },
    { name: "D. Bidang Humas, Publikasi dan Media Informasi", sortOrder: 5, description: "Bidang Humas, Publikasi dan Media Informasi." },
    { name: "E. Bidang Pengembangan Pemberdayaan Sumber Daya dan Kesejahteraan Sosial", sortOrder: 6, description: "Bidang Pengembangan Pemberdayaan Sumber Daya dan Kesejahteraan Sosial." },
    { name: "F. Bidang Usaha Ekonomi Produktif", sortOrder: 7, description: "Bidang Usaha Ekonomi Produktif." },
    { name: "G. Bidang Lingkungan Hidup dan Kepariwisataan", sortOrder: 8, description: "Bidang Lingkungan Hidup dan Kepariwisataan." },
    { name: "H. Bidang Kerjasama Kemitraan dengan Pemerintahan PSKS dan Badan Usaha", sortOrder: 9, description: "Bidang Kerjasama Kemitraan dengan Pemerintahan PSKS dan Badan Usaha." },
    { name: "I. Bidang Advokasi, Hukum dan Hak Asasi Manusia", sortOrder: 10, description: "Bidang Advokasi, Hukum dan Hak Asasi Manusia." },
    { name: "J. Bidang Kerohanian dan Pembinaan Mental", sortOrder: 11, description: "Bidang Kerohanian dan Pembinaan Mental." },
  ];

  const deptMap: Record<string, string> = {};
  for (const d of deptsSpec) {
    const rec = await prisma.organizationDepartment.upsert({
      where: { name: d.name },
      update: { sortOrder: d.sortOrder, description: d.description },
      create: d,
    });
    deptMap[d.name] = rec.id;
  }

  // Clear existing Kecamatan-level members and insert exact 45 official SK PAW 2025-2030 roster
  await prisma.organizationMember.deleteMany({
    where: { villageUnitId: null },
  });

  // Clean up old demo-only departments/positions if unused
  const officialDeptNames = new Set(deptsSpec.map((d) => d.name));
  const allDepts = await prisma.organizationDepartment.findMany({ include: { _count: { select: { members: true } } } });
  for (const d of allDepts) {
    if (!officialDeptNames.has(d.name) && d._count.members === 0) {
      await prisma.organizationDepartment.delete({ where: { id: d.id } });
    }
  }

  const officialMembers: Array<{
    fullName: string;
    position: string;
    department: string;
    order: number;
  }> = [
    // PENGURUS INTI (9)
    { fullName: "Ridwan Nur Rohman", position: "Ketua", department: "Pengurus Inti", order: 1 },
    { fullName: "Muhamad Yakub", position: "Wakil Ketua I", department: "Pengurus Inti", order: 2 },
    { fullName: "Muhamad Ridwan", position: "Wakil Ketua II", department: "Pengurus Inti", order: 3 },
    { fullName: "Rilvan Fadilah", position: "Wakil Ketua III", department: "Pengurus Inti", order: 4 },
    { fullName: "Taufik Rahman", position: "Wakil Ketua IV", department: "Pengurus Inti", order: 5 },
    { fullName: "Felipe Armando Siboro", position: "Sekretaris", department: "Pengurus Inti", order: 6 },
    { fullName: "Rani Susanti", position: "Wakil Sekretaris", department: "Pengurus Inti", order: 7 },
    { fullName: "Agil Mulyana", position: "Bendahara", department: "Pengurus Inti", order: 8 },
    { fullName: "Lusi Lusilawati", position: "Wakil Bendahara", department: "Pengurus Inti", order: 9 },

    // A. BIDANG ORGANISASI DAN KELEMBAGAAN (4)
    { fullName: "Jajang Nurjaman", position: "Ketua Bidang", department: "A. Bidang Organisasi dan Kelembagaan", order: 10 },
    { fullName: "Ahmad Rosidin", position: "Anggota", department: "A. Bidang Organisasi dan Kelembagaan", order: 11 },
    { fullName: "Abdulah Algifari", position: "Anggota", department: "A. Bidang Organisasi dan Kelembagaan", order: 12 },
    { fullName: "Ari Indra", position: "Anggota", department: "A. Bidang Organisasi dan Kelembagaan", order: 13 },

    // B. BIDANG PENDIDIKAN, PENELITIAN DAN PENGEMBANGAN (3)
    { fullName: "Budi Mulyadi", position: "Ketua Bidang", department: "B. Bidang Pendidikan, Penelitian dan Pengembangan", order: 14 },
    { fullName: "Cici Fitriani", position: "Anggota", department: "B. Bidang Pendidikan, Penelitian dan Pengembangan", order: 15 },
    { fullName: "Bayu Moch. Ridwan", position: "Anggota", department: "B. Bidang Pendidikan, Penelitian dan Pengembangan", order: 16 },

    // C. BIDANG OLAHRAGA DAN KESENIAN (4)
    { fullName: "Dadan Dandy", position: "Ketua Bidang", department: "C. Bidang Olahraga dan Kesenian", order: 17 },
    { fullName: "Muhamad Jamil", position: "Anggota", department: "C. Bidang Olahraga dan Kesenian", order: 18 },
    { fullName: "Yari Ardiansyah", position: "Anggota", department: "C. Bidang Olahraga dan Kesenian", order: 19 },
    { fullName: "Rafli Ariesta", position: "Anggota", department: "C. Bidang Olahraga dan Kesenian", order: 20 },

    // D. BIDANG HUMAS, PUBLIKASI DAN MEDIA INFORMASI (4)
    { fullName: "Siti Nurohmah", position: "Ketua Bidang", department: "D. Bidang Humas, Publikasi dan Media Informasi", order: 21 },
    { fullName: "Rizki Fauzan", position: "Anggota", department: "D. Bidang Humas, Publikasi dan Media Informasi", order: 22 },
    { fullName: "Robby Riandi", position: "Anggota", department: "D. Bidang Humas, Publikasi dan Media Informasi", order: 23 },
    { fullName: "Yuda Maulana", position: "Anggota", department: "D. Bidang Humas, Publikasi dan Media Informasi", order: 24 },

    // E. BIDANG PENGEMBANGAN PEMBERDAYAAN SUMBER DAYA DAN KESEJAHTERAAN SOSIAL (3)
    { fullName: "Budi Burhanudin", position: "Ketua Bidang", department: "E. Bidang Pengembangan Pemberdayaan Sumber Daya dan Kesejahteraan Sosial", order: 25 },
    { fullName: "Sani Nur’aisyiyyah", position: "Anggota", department: "E. Bidang Pengembangan Pemberdayaan Sumber Daya dan Kesejahteraan Sosial", order: 26 },
    { fullName: "Asep Muhidin", position: "Anggota", department: "E. Bidang Pengembangan Pemberdayaan Sumber Daya dan Kesejahteraan Sosial", order: 27 },

    // F. BIDANG USAHA EKONOMI PRODUKTIF (4)
    { fullName: "Lukman Hakim", position: "Ketua Bidang", department: "F. Bidang Usaha Ekonomi Produktif", order: 28 },
    { fullName: "Cep Dik Dik P. T", position: "Anggota", department: "F. Bidang Usaha Ekonomi Produktif", order: 29 },
    { fullName: "Ayi Saepudin", position: "Anggota", department: "F. Bidang Usaha Ekonomi Produktif", order: 30 },
    { fullName: "Alfi Nurizkya", position: "Anggota", department: "F. Bidang Usaha Ekonomi Produktif", order: 31 },

    // G. BIDANG LINGKUNGAN HIDUP DAN KEPARIWISATAAN (3)
    { fullName: "D.J. Yusup", position: "Ketua Bidang", department: "G. Bidang Lingkungan Hidup dan Kepariwisataan", order: 32 },
    { fullName: "Ahmad Solahudin", position: "Anggota", department: "G. Bidang Lingkungan Hidup dan Kepariwisataan", order: 33 },
    { fullName: "Wilham Rifqi Rifaldy", position: "Anggota", department: "G. Bidang Lingkungan Hidup dan Kepariwisataan", order: 34 },

    // H. BIDANG KERJASAMA KEMITRAAN DENGAN PEMERINTAHAN PSKS DAN BADAN USAHA (5)
    { fullName: "Iwan Setiawan", position: "Ketua Bidang", department: "H. Bidang Kerjasama Kemitraan dengan Pemerintahan PSKS dan Badan Usaha", order: 35 },
    { fullName: "Nuril Akbar H", position: "Anggota", department: "H. Bidang Kerjasama Kemitraan dengan Pemerintahan PSKS dan Badan Usaha", order: 36 },
    { fullName: "Ujang Saepuloh", position: "Anggota", department: "H. Bidang Kerjasama Kemitraan dengan Pemerintahan PSKS dan Badan Usaha", order: 37 },
    { fullName: "Asep Hendra Pamungkas", position: "Anggota", department: "H. Bidang Kerjasama Kemitraan dengan Pemerintahan PSKS dan Badan Usaha", order: 38 },
    { fullName: "Suwadi", position: "Anggota", department: "H. Bidang Kerjasama Kemitraan dengan Pemerintahan PSKS dan Badan Usaha", order: 39 },

    // I. BIDANG ADVOKASI, HUKUM DAN HAK ASASI MANUSIA (3)
    { fullName: "Irwandi Hadiansyah", position: "Ketua Bidang", department: "I. Bidang Advokasi, Hukum dan Hak Asasi Manusia", order: 40 },
    { fullName: "Gian Permana Putra", position: "Anggota", department: "I. Bidang Advokasi, Hukum dan Hak Asasi Manusia", order: 41 },
    { fullName: "Popo Saprudin", position: "Anggota", department: "I. Bidang Advokasi, Hukum dan Hak Asasi Manusia", order: 42 },

    // J. BIDANG KEROHANIAN DAN PEMBINAAN MENTAL (3)
    { fullName: "Obi Salam", position: "Ketua Bidang", department: "J. Bidang Kerohanian dan Pembinaan Mental", order: 43 },
    { fullName: "Misbahul Munir", position: "Anggota", department: "J. Bidang Kerohanian dan Pembinaan Mental", order: 44 },
    { fullName: "Rafi Cahya Sumirat", position: "Anggota", department: "J. Bidang Kerohanian dan Pembinaan Mental", order: 45 },
  ];

  for (const m of officialMembers) {
    await prisma.organizationMember.create({
      data: {
        fullName: m.fullName,
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap[m.position],
        departmentId: deptMap[m.department],
        period: "2025–2030",
        hierarchyOrder: m.order,
        isActive: true,
        isDemo: false,
      },
    });
  }

  console.log(`Berhasil menyinkronkan ${officialMembers.length} pengurus resmi sesuai SK PAW 2025–2030!`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

