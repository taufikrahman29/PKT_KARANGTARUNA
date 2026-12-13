import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Memulai seeding database Portal Digital Karang Taruna Kecamatan Cikancung...");

  // 1. Permissions
  const permissionsData = [
    { code: "system:admin", name: "Akses Penuh Sistem", module: "system" },
    { code: "users:manage", name: "Kelola Pengguna & Role", module: "users" },
    { code: "settings:manage", name: "Pengaturan Website & Backup", module: "settings" },
    { code: "org:manage", name: "Kelola Profil & Struktur Organisasi", module: "organization" },
    { code: "news:manage_all", name: "Kelola & Moderasi Semua Berita", module: "news" },
    { code: "news:manage_unit", name: "Kelola Berita Unit Desa Sendiri", module: "news" },
    { code: "gallery:manage_all", name: "Kelola Semua Galeri", module: "gallery" },
    { code: "gallery:manage_unit", name: "Kelola Galeri Unit Desa Sendiri", module: "gallery" },
    { code: "event:manage_all", name: "Kelola & Moderasi Semua Agenda", module: "events" },
    { code: "event:manage_unit", name: "Kelola Agenda Unit Desa Sendiri", module: "events" },
    { code: "unit:manage_all", name: "Kelola Semua Portal Unit Desa", module: "units" },
    { code: "unit:manage_own", name: "Kelola Profil Unit Desa Sendiri", module: "units" },
    { code: "complaint:manage", name: "Kelola & Tindak Lanjut Pengaduan", module: "complaints" },
    { code: "complaint:read_confidential", name: "Akses Pengaduan Rahasia", module: "complaints" },
    { code: "antarkarta:manage", name: "Kelola Pesanan, Driver, Tarif ANTAR KARTA", module: "antarkarta" },
    { code: "reports:view", name: "Lihat Statistik & Ekspor Laporan", module: "reports" },
  ];

  const permMap: Record<string, string> = {};
  for (const p of permissionsData) {
    const rec = await prisma.permission.upsert({
      where: { code: p.code },
      update: { name: p.name, module: p.module },
      create: p,
    });
    permMap[p.code] = rec.id;
  }

  // 2. Roles
  const rolesConfig: Array<{ code: string; name: string; description: string; perms: string[] }> = [
    {
      code: "SUPER_ADMIN",
      name: "Super Admin",
      description: "Memiliki akses penuh ke seluruh sistem, pengguna, backup, dan konfigurasi.",
      perms: permissionsData.map((p) => p.code),
    },
    {
      code: "ADMIN_KECAMATAN",
      name: "Admin Kecamatan",
      description: "Mengelola profil organisasi, struktur kepengurusan, berita, agenda, galeri, dan moderasi unit desa.",
      perms: [
        "org:manage",
        "news:manage_all",
        "gallery:manage_all",
        "event:manage_all",
        "unit:manage_all",
        "reports:view",
      ],
    },
    {
      code: "ADMIN_PENGADUAN",
      name: "Admin Pengaduan",
      description: "Mengelola laporan dan aspirasi masyarakat termasuk laporan rahasia.",
      perms: ["complaint:manage", "complaint:read_confidential", "reports:view"],
    },
    {
      code: "ADMIN_ANTAR_KARTA",
      name: "Admin ANTAR KARTA",
      description: "Mengelola pesanan, tarif, pelanggan, driver, dan transaksi ANTAR KARTA.",
      perms: ["antarkarta:manage", "reports:view"],
    },
    {
      code: "ADMIN_UNIT_DESA",
      name: "Admin Unit Desa",
      description: "Mengelola profil, berita, galeri, struktur, dan agenda milik unit desanya sendiri.",
      perms: ["news:manage_unit", "gallery:manage_unit", "event:manage_unit", "unit:manage_own"],
    },
    {
      code: "PENGUNJUNG",
      name: "Pengunjung",
      description: "Masyarakat atau anggota umum yang membaca informasi, mengirim pengaduan, dan memesan layanan.",
      perms: [],
    },
  ];

  const roleMap: Record<string, string> = {};
  for (const r of rolesConfig) {
    const role = await prisma.role.upsert({
      where: { code: r.code },
      update: { name: r.name, description: r.description },
      create: { code: r.code, name: r.name, description: r.description },
    });
    roleMap[r.code] = role.id;

    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    for (const pCode of r.perms) {
      await prisma.rolePermission.create({
        data: { roleId: role.id, permissionId: permMap[pCode] },
      });
    }
  }

  // 3. 9 Villages & Village Units
  const villagesList = [
    { name: "Desa Cikancung", slug: "cikancung", code: "3204212001" },
    { name: "Desa Cikasungka", slug: "cikasungka", code: "3204212002" },
    { name: "Desa Ciluluk", slug: "ciluluk", code: "3204212003" },
    { name: "Desa Hegarmanah", slug: "hegarmanah", code: "3204212004" },
    { name: "Desa Mandalasari", slug: "mandalasari", code: "3204212005" },
    { name: "Desa Mekarlaksana", slug: "mekarlaksana", code: "3204212006" },
    { name: "Desa Srirahayu", slug: "srirahayu", code: "3204212007" },
    { name: "Desa Tanjunglaya", slug: "tanjunglaya", code: "3204212008" },
    { name: "Desa Cihanyir", slug: "cihanyir", code: "3204212009" },
  ];

  const unitMap: Record<string, string> = {};
  const villageMap: Record<string, string> = {};

  for (const v of villagesList) {
    const village = await prisma.village.upsert({
      where: { slug: v.slug },
      update: { name: v.name, code: v.code },
      create: {
        name: v.name,
        slug: v.slug,
        code: v.code,
        description: `Wilayah administratif ${v.name}, Kecamatan Cikancung, Kabupaten Bandung, Jawa Barat.`,
      },
    });
    villageMap[v.slug] = village.id;

    const unitName = `Karang Taruna ${v.name}`;
    const unit = await prisma.villageUnit.upsert({
      where: { slug: v.slug },
      update: { name: unitName },
      create: {
        name: unitName,
        slug: v.slug,
        villageId: village.id,
        chairperson: `Ketua Unit ${v.name} [DEMO]`,
        phone: "0812-0000-0000 [DEMO]",
        email: `karta.${v.slug}@cikancung.demo.id`,
        address: `Sekretariat ${unitName}, Kantor ${v.name}, Kec. Cikancung, Kab. Bandung`,
        logoUrl: "/images/logo-karta.png",
        bannerUrl: "/images/demo-activity-1.svg",
        profileText: `[DEMO] ${unitName} adalah wadah pengembangan generasi muda dan penggerak kegiatan sosial kemasyarakatan di tingkat ${v.name}, Kecamatan Cikancung. Data profil resmi dapat diperbarui langsung oleh pengurus unit desa melalui dashboard.`,
        workPrograms: `[DEMO] 1. Bakti Sosial Pemuda ${v.name}\n2. Pelatihan Kewirausahaan & Ekonomi Kreatif\n3. Pembinaan Olahraga & Seni Budaya Lokal\n4. Tanggap Darurat & Lingkungan Bersih`,
        achievements: `[DEMO] Penggerak Pemuda Aktif Tingkat Kecamatan Cikancung (Label Contoh DEMO).`,
      },
    });
    unitMap[v.slug] = unit.id;
  }

  // 4. Users (Password hashed with bcryptjs)
  const defaultPasswordHash = await bcrypt.hash("KartaCikancung2026!", 10);
  const demoUserHash = await bcrypt.hash("Demo12345!", 10);

  const superAdmin = await prisma.user.upsert({
    where: { username: "superadmin" },
    update: {},
    create: {
      username: "superadmin",
      email: "superadmin@karta-cikancung.id",
      passwordHash: defaultPasswordHash,
      fullName: "Super Admin Portal [DEMO]",
      phone: "6281200000001",
      roleId: roleMap["SUPER_ADMIN"],
    },
  });

  const adminKecamatan = await prisma.user.upsert({
    where: { username: "admin_kecamatan" },
    update: {},
    create: {
      username: "admin_kecamatan",
      email: "kecamatan@karta-cikancung.id",
      passwordHash: defaultPasswordHash,
      fullName: "Admin Kecamatan Cikancung [DEMO]",
      phone: "6281200000002",
      roleId: roleMap["ADMIN_KECAMATAN"],
    },
  });

  await prisma.user.upsert({
    where: { username: "admin_pengaduan" },
    update: {},
    create: {
      username: "admin_pengaduan",
      email: "pengaduan@karta-cikancung.id",
      passwordHash: defaultPasswordHash,
      fullName: "Petugas Layanan Pengaduan [DEMO]",
      phone: "6281200000003",
      roleId: roleMap["ADMIN_PENGADUAN"],
    },
  });

  await prisma.user.upsert({
    where: { username: "admin_antarkarta" },
    update: {},
    create: {
      username: "admin_antarkarta",
      email: "antarkarta@karta-cikancung.id",
      passwordHash: defaultPasswordHash,
      fullName: "Koordinator ANTAR KARTA [DEMO]",
      phone: "6281200000004",
      roleId: roleMap["ADMIN_ANTAR_KARTA"],
    },
  });

  await prisma.user.upsert({
    where: { username: "pengunjung_demo" },
    update: {},
    create: {
      username: "pengunjung_demo",
      email: "pengunjung@karta-cikancung.id",
      passwordHash: demoUserHash,
      fullName: "Akun Pengunjung [DEMO]",
      phone: "6281200000099",
      roleId: roleMap["PENGUNJUNG"],
    },
  });

  const unitUsers: Record<string, string> = {};
  for (const v of villagesList) {
    const uname = `unit_${v.slug}`;
    const u = await prisma.user.upsert({
      where: { username: uname },
      update: {},
      create: {
        username: uname,
        email: `${uname}@karta-cikancung.id`,
        passwordHash: defaultPasswordHash,
        fullName: `Pengurus ${v.name} [DEMO]`,
        phone: "6281200000100",
        roleId: roleMap["ADMIN_UNIT_DESA"],
        villageUnitId: unitMap[v.slug],
      },
    });
    unitUsers[v.slug] = u.id;
  }

  // 5. Organization Profile
  await prisma.organizationProfile.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      name: "Karang Taruna Kecamatan Cikancung",
      tagline: "KARANG TARUNA HADIR, PEMUDA BERGERAK, MASYARAKAT BERDAYA.",
      subTagline: "Dari Pemuda, Oleh Pemuda, Untuk Masyarakat.",
      heroTitle: "Karang Taruna Kecamatan Cikancung",
      heroSubtitle:
        "Portal digital resmi pusat informasi, pelayanan aspirasi masyarakat, kolaborasi 9 unit desa, dan layanan ekonomi pemuda di Kabupaten Bandung – Jawa Barat.",
      heroImageUrl: "/images/hero-pemuda.svg",
      logoUrl: "/images/logo-karta.png",
      chairpersonName: "Ketua Karang Taruna Kec. Cikancung [DEMO]",
      chairpersonTitle: "Ketua Karang Taruna Kecamatan Cikancung (Periode Resmi Dapat Diperbarui Admin)",
      chairpersonPhoto: "/images/avatar-placeholder.svg",
      chairpersonWelcome:
        "[DEMO] Assalamu'alaikum Wr. Wb. Sampurasun!\n\nSelamat datang di Portal Digital Resmi Karang Taruna Kecamatan Cikancung, Kabupaten Bandung. Kehadiran portal ini merupakan komitmen nyata kami untuk menghadirkan tata kelola organisasi kepemudaan yang transparan, responsif, dan terintegrasi bersama seluruh sembilan Karang Taruna Unit Desa.\n\nMelalui fitur pengaduan aspirasi, publikasi kegiatan desa, hingga layanan ekonomi pemuda ANTAR KARTA, mari bersama kita wujudkan Kecamatan Cikancung yang lebih berdaya dan bersatu. Silakan perbarui sambutan resmi ini melalui Dashboard Admin.",
      shortProfile:
        "Karang Taruna Kecamatan Cikancung adalah organisasi sosial kemasyarakatan kepemudaan tingkat kecamatan di Kabupaten Bandung, Jawa Barat, yang membina dan mengoordinasikan 9 Karang Taruna Unit Desa dalam bidang sosial, kepemudaan, pemberdayaan ekonomi, dan pengabdian masyarakat.",
      history:
        "[DEMO] Karang Taruna Kecamatan Cikancung tumbuh bersama semangat kesetiakawanan sosial pemuda di Kabupaten Bandung sejak awal pendiriannya sebagai mitra strategis pemerintah kecamatan dan desa. Seiring transformasi digital, pada periode kepengurusan terbaru dibentuk Portal Digital Terpadu untuk menyatukan informasi dan layanan bagi masyarakat di 9 desa wilayah Kecamatan Cikancung.",
      vision:
        "[DEMO] Terwujudnya pemuda Kecamatan Cikancung yang berkarakter, mandiri, kreatif, berdaya saing, serta berjiwa kesetiakawanan sosial tinggi demi kesejahteraan masyarakat.",
      mission:
        "[DEMO] 1. Menguatkan konsolidasi dan kapasitas organisasi Karang Taruna Kecamatan hingga 9 Unit Desa.\n2. Mengembangkan program pemberdayaan ekonomi kreatif pemuda dan layanan sosial seperti ANTAR KARTA.\n3. Menyediakan kanal aspirasi masyarakat yang cepat, terbuka, dan akuntabel.\n4. Mendorong kolaborasi kepemudaan dalam pendidikan, olahraga, seni budaya, dan pelestarian lingkungan.",
      objectives:
        "[DEMO] 1. Mewujudkan pertumbuhan dan perkembangan setiap anggota masyarakat yang berkualitas, terampil, cerdas, inovatif, dan berkarakter.\n2. Menumbuhkan kesadaran dan tanggung jawab sosial generasi muda dalam mencegah, menangkal, dan menanggulangi masalah kesejahteraan sosial.\n3. Memperkuat kemitraan antar 9 desa di Kecamatan Cikancung.",
      dutiesAndFunctions:
        "[DEMO] Tugas Pokok: Menanggulangi berbagai masalah kesejahteraan sosial terutama yang dihadapi generasi muda bersama pemerintah dan komponen masyarakat lainnya.\n\nFungsi: Penyelenggara usaha kesejahteraan sosial, pendidikan dan pelatihan pemuda, pemberdayaan ekonomi produktif, serta pemupukan kesetiakawanan sosial.",
      workPrograms:
        "[DEMO] 1. Digitalisasi Organisasi & Portal 9 Unit Desa\n2. Layanan Sosial & Ekonomi Pemuda ANTAR KARTA\n3. Pusat Pengaduan & Aspirasi Masyarakat Terpadu\n4. Festival Pemuda, Olahraga, & Pekan Kreativitas Cikancung\n5. Aksi Tanggap Bencana & Peduli Lingkungan",
      orgIdentity:
        "Nama Resmi: Karang Taruna Kecamatan Cikancung\nKedudukan: Kecamatan Cikancung, Kabupaten Bandung, Jawa Barat\nDasar: Pedoman Dasar & Pedoman Rumah Tangga Karang Taruna\nSemboyan: Aditya Karya Mahatva Yodha — Dari Pemuda, Oleh Pemuda, Untuk Masyarakat.",
      workArea:
        "Meliputi seluruh wilayah administratif Kecamatan Cikancung, Kabupaten Bandung, Provinsi Jawa Barat, mencakup 9 desa: Cikancung, Cikasungka, Ciluluk, Hegarmanah, Mandalasari, Mekarlaksana, Srirahayu, Tanjunglaya, dan Cihanyir.",
      address: "Sekretariat Karang Taruna Kecamatan Cikancung, Jl. Raya Cikancung, Kab. Bandung, Jawa Barat [DEMO]",
      email: "sekretariat@karta-cikancung.id",
      phone: "022-0000000 [DEMO]",
      whatsappAdmin: "6281200000000",
      whatsappAntarKarta: "6281200000000",
      instagramUrl: "https://instagram.com",
      facebookUrl: "https://facebook.com",
      youtubeUrl: "https://youtube.com",
      tiktokUrl: "https://tiktok.com",
      visitorCount: 124,
      antarBaseRatePer3Km: 10000,
      antarFreeWeightKg: 10,
      antarExtraPerKg: 2000,
      antarPoskoInfo:
        "Posko Layanan ANTAR KARTA berada di Sekretariat Karang Taruna Kecamatan Cikancung (Senin–Minggu, 08.00–20.00 WIB). Masyarakat dapat memesan langsung via website, WhatsApp admin, atau datang ke posko.",
    },
  });

  // 6. Organization Positions & Departments
  const positionsData = [
    { name: "Ketua", tierLevel: 1, sortOrder: 1, description: "Pimpinan tertinggi organisasi tingkat kecamatan/unit." },
    { name: "Wakil Ketua", tierLevel: 2, sortOrder: 2, description: "Membantu dan mewakili Ketua dalam menjalankan roda organisasi." },
    { name: "Sekretaris", tierLevel: 3, sortOrder: 3, description: "Penanggung jawab administrasi, persuratan, dan dokumentasi." },
    { name: "Wakil Sekretaris", tierLevel: 3, sortOrder: 4, description: "Membantu Sekretaris dalam tata kelola administrasi." },
    { name: "Bendahara", tierLevel: 3, sortOrder: 5, description: "Pengelola keuangan, anggaran, dan pelaporan kas organisasi." },
    { name: "Wakil Bendahara", tierLevel: 3, sortOrder: 6, description: "Membantu Bendahara dalam pembukuan dan administrasi keuangan." },
    { name: "Ketua Bidang", tierLevel: 4, sortOrder: 7, description: "Memimpin pelaksanaan program pada bidang masing-masing." },
    { name: "Wakil Ketua Bidang", tierLevel: 4, sortOrder: 8, description: "Mendampingi Ketua Bidang dalam koordinasi program." },
    { name: "Anggota Bidang", tierLevel: 5, sortOrder: 9, description: "Pelaksana teknis program kerja bidang." },
    { name: "Koordinator", tierLevel: 5, sortOrder: 10, description: "Koordinator wilayah atau operasional lapangan." },
    { name: "Jabatan Tambahan Lainnya", tierLevel: 5, sortOrder: 11, description: "Jabatan fungsional tambahan sesuai kebutuhan organisasi." },
  ];

  const posMap: Record<string, string> = {};
  for (const pos of positionsData) {
    const rec = await prisma.organizationPosition.upsert({
      where: { name: pos.name },
      update: { tierLevel: pos.tierLevel, sortOrder: pos.sortOrder },
      create: pos,
    });
    posMap[pos.name] = rec.id;
  }

  const deptsData = [
    { name: "Pengurus Harian", sortOrder: 1, description: "Unsur pimpinan inti organisasi." },
    { name: "Bidang Organisasi & Kaderisasi", sortOrder: 2, description: "Pengembangan SDM, keanggotaan, dan konsolidasi 9 unit desa." },
    { name: "Bidang Ekonomi Kreatif & Kewirausahaan", sortOrder: 3, description: "Pemberdayaan ekonomi pemuda termasuk pengelolaan ANTAR KARTA." },
    { name: "Bidang Sosial, Kesehatan & Lingkungan", sortOrder: 4, description: "Pengabdian masyarakat, bakti sosial, tanggap bencana, dan lingkungan hidup." },
    { name: "Bidang Olahraga, Seni & Budaya", sortOrder: 5, description: "Pembinaan minat bakat pemuda dan pelestarian budaya Sunda." },
    { name: "Bidang Komunikasi, Informasi & Digitalisasi", sortOrder: 6, description: "Publikasi media, pengelolaan portal digital, dan aspirasi masyarakat." },
  ];

  const deptMap: Record<string, string> = {};
  for (const d of deptsData) {
    const rec = await prisma.organizationDepartment.upsert({
      where: { name: d.name },
      update: { sortOrder: d.sortOrder },
      create: d,
    });
    deptMap[d.name] = rec.id;
  }

  // Seed DEMO Organization Members (only if empty so admin edits aren't overwritten)
  const existingMembers = await prisma.organizationMember.count();
  if (existingMembers === 0) {
    const demoMembers = [
      {
        fullName: "Pengurus Ketua [DEMO]",
        academicTitle: "S.Sos. [DEMO]",
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap["Ketua"],
        departmentId: deptMap["Pengurus Harian"],
        taskDescription: "[DEMO] Memimpin dan mengoordinasikan seluruh kegiatan Karang Taruna Kecamatan Cikancung.",
        period: "2024 - 2029",
        hierarchyOrder: 1,
        isActive: true,
        isDemo: true,
      },
      {
        fullName: "Pengurus Wakil Ketua I [DEMO]",
        academicTitle: "S.Pd. [DEMO]",
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap["Wakil Ketua"],
        departmentId: deptMap["Pengurus Harian"],
        taskDescription: "[DEMO] Mengoordinasikan bidang organisasi, kaderisasi, dan hubungan antar unit desa.",
        period: "2024 - 2029",
        hierarchyOrder: 2,
        isActive: true,
        isDemo: true,
      },
      {
        fullName: "Pengurus Wakil Ketua II [DEMO]",
        academicTitle: "S.E. [DEMO]",
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap["Wakil Ketua"],
        departmentId: deptMap["Pengurus Harian"],
        taskDescription: "[DEMO] Mengoordinasikan bidang ekonomi kreatif, sosial, dan kemitraan.",
        period: "2024 - 2029",
        hierarchyOrder: 3,
        isActive: true,
        isDemo: true,
      },
      {
        fullName: "Pengurus Sekretaris [DEMO]",
        academicTitle: "S.Kom. [DEMO]",
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap["Sekretaris"],
        departmentId: deptMap["Pengurus Harian"],
        taskDescription: "[DEMO] Mengelola administrasi kesekretariatan, arsip, dan tata naskah organisasi.",
        period: "2024 - 2029",
        hierarchyOrder: 4,
        isActive: true,
        isDemo: true,
      },
      {
        fullName: "Pengurus Wakil Sekretaris [DEMO]",
        academicTitle: "A.Md. [DEMO]",
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap["Wakil Sekretaris"],
        departmentId: deptMap["Pengurus Harian"],
        taskDescription: "[DEMO] Membantu pencatatan notulensi rapat dan pengelolaan surat masuk/keluar.",
        period: "2024 - 2029",
        hierarchyOrder: 5,
        isActive: true,
        isDemo: true,
      },
      {
        fullName: "Pengurus Bendahara [DEMO]",
        academicTitle: "S.Ak. [DEMO]",
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap["Bendahara"],
        departmentId: deptMap["Pengurus Harian"],
        taskDescription: "[DEMO] Mengelola kas, anggaran program, dan transparansi laporan keuangan.",
        period: "2024 - 2029",
        hierarchyOrder: 6,
        isActive: true,
        isDemo: true,
      },
      {
        fullName: "Ketua Bidang Kaderisasi [DEMO]",
        academicTitle: null,
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap["Ketua Bidang"],
        departmentId: deptMap["Bidang Organisasi & Kaderisasi"],
        taskDescription: "[DEMO] Membina kader pemuda di 9 Karang Taruna Unit Desa Kecamatan Cikancung.",
        period: "2024 - 2029",
        hierarchyOrder: 7,
        isActive: true,
        isDemo: true,
      },
      {
        fullName: "Ketua Bidang Ekonomi Kreatif [DEMO]",
        academicTitle: "S.M. [DEMO]",
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap["Ketua Bidang"],
        departmentId: deptMap["Bidang Ekonomi Kreatif & Kewirausahaan"],
        taskDescription: "[DEMO] Mengelola pengembangan UMKM pemuda dan layanan ANTAR KARTA.",
        period: "2024 - 2029",
        hierarchyOrder: 8,
        isActive: true,
        isDemo: true,
      },
      {
        fullName: "Ketua Bidang Sosial & Lingkungan [DEMO]",
        academicTitle: null,
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap["Ketua Bidang"],
        departmentId: deptMap["Bidang Sosial, Kesehatan & Lingkungan"],
        taskDescription: "[DEMO] Menggerakkan aksi bakti sosial, donor darah, dan kebersihan lingkungan.",
        period: "2024 - 2029",
        hierarchyOrder: 9,
        isActive: true,
        isDemo: true,
      },
      {
        fullName: "Ketua Bidang Kominfo & Digital [DEMO]",
        academicTitle: null,
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap["Ketua Bidang"],
        departmentId: deptMap["Bidang Komunikasi, Informasi & Digitalisasi"],
        taskDescription: "[DEMO] Mengelola Portal Digital, publikasi kegiatan, dan kanal aspirasi.",
        period: "2024 - 2029",
        hierarchyOrder: 10,
        isActive: true,
        isDemo: true,
      },
      {
        fullName: "Koordinator Lapangan ANTAR KARTA [DEMO]",
        academicTitle: null,
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap["Koordinator"],
        departmentId: deptMap["Bidang Ekonomi Kreatif & Kewirausahaan"],
        taskDescription: "[DEMO] Mengatur operasional harian posko dan penugasan driver pemuda.",
        period: "2024 - 2029",
        hierarchyOrder: 11,
        isActive: true,
        isDemo: true,
      },
      {
        fullName: "Anggota Bidang Dokumentasi [DEMO]",
        academicTitle: null,
        photoUrl: "/images/avatar-placeholder.svg",
        positionId: posMap["Anggota Bidang"],
        departmentId: deptMap["Bidang Komunikasi, Informasi & Digitalisasi"],
        taskDescription: "[DEMO] Meliput dan mendokumentasikan agenda kegiatan kecamatan & desa.",
        period: "2024 - 2029",
        hierarchyOrder: 12,
        isActive: true,
        isDemo: true,
      },
    ];

    for (const m of demoMembers) {
      await prisma.organizationMember.create({ data: m });
    }
  }

  // 7. Article Categories (9 exact categories)
  const categories = [
    { name: "Kegiatan Kecamatan", slug: "kegiatan-kecamatan" },
    { name: "Kegiatan Unit Desa", slug: "kegiatan-unit-desa" },
    { name: "Sosial dan Kemasyarakatan", slug: "sosial-kemasyarakatan" },
    { name: "Kepemudaan", slug: "kepemudaan" },
    { name: "Pendidikan", slug: "pendidikan" },
    { name: "Olahraga", slug: "olahraga" },
    { name: "Pelatihan dan Pemberdayaan", slug: "pelatihan-pemberdayaan" },
    { name: "Prestasi Pemuda", slug: "prestasi-pemuda" },
    { name: "Pengumuman", slug: "pengumuman" },
  ];

  const catMap: Record<string, string> = {};
  for (const c of categories) {
    const rec = await prisma.articleCategory.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: c,
    });
    catMap[c.slug] = rec.id;
  }

  // 8. Seed DEMO Articles
  const existingArticles = await prisma.article.count();
  if (existingArticles === 0) {
    await prisma.article.createMany({
      data: [
        {
          title: "[DEMO] Peluncuran Portal Digital Karang Taruna Kecamatan Cikancung & Layanan ANTAR KARTA",
          slug: "demo-peluncuran-portal-digital-cikancung",
          excerpt:
            "[DEMO] Langkah transformasi digital Karang Taruna Kecamatan Cikancung untuk mengintegrasikan 9 unit desa, pengaduan masyarakat, dan layanan jasa pemuda.",
          content:
            "[DEMO] Karang Taruna Kecamatan Cikancung resmi memperkenalkan Portal Digital Terpadu sebagai pusat informasi, komunikasi, serta layanan masyarakat di Kabupaten Bandung.\n\nMelalui portal ini, masyarakat dari sembilan desa di wilayah Kecamatan Cikancung dapat memantau kegiatan pemuda, menyampaikan aspirasi melalui Pusat Pengaduan & Aspirasi dengan nomor tiket otomatis, serta memanfaatkan layanan antar barang dan dokumen ANTAR KARTA.\n\nSeluruh artikel bertanda [DEMO] merupakan konten contoh awal yang dapat diedit atau diganti oleh administrator kecamatan melalui dashboard.",
          coverImageUrl: "/images/demo-activity-1.svg",
          galleryJson: JSON.stringify(["/images/demo-activity-1.svg", "/images/demo-activity-2.svg"]),
          location: "Kecamatan Cikancung, Kab. Bandung",
          eventDate: new Date("2026-12-01"),
          uploaderName: "Tim Kominfo Kecamatan [DEMO]",
          categoryId: catMap["kegiatan-kecamatan"],
          authorId: adminKecamatan.id,
          status: "APPROVED",
          moderatedById: superAdmin.id,
          moderatedAt: new Date(),
          publishedAt: new Date("2026-12-01"),
          viewCount: 86,
          isFeatured: true,
          isDemo: true,
        },
        {
          title: "[DEMO] Aksi Bersih Lingkungan & Penanaman Pohon Pemuda Desa Cikancung",
          slug: "demo-aksi-bersih-lingkungan-desa-cikancung",
          excerpt:
            "[DEMO] Kolaborasi Karang Taruna Desa Cikancung bersama warga menjaga kebersihan saluran air dan penghijauan jalan desa.",
          content:
            "[DEMO] Karang Taruna Unit Desa Cikancung menggelar kerja bakti lingkungan dan penanaman bibit pohon produktif bersama warga setempat.\n\nKegiatan ini diikuti puluhan anggota pemuda desa sebagai wujud kepedulian terhadap kelestarian lingkungan dan pencegahan genangan saat musim hujan.",
          coverImageUrl: "/images/demo-activity-2.svg",
          galleryJson: JSON.stringify(["/images/demo-activity-2.svg"]),
          location: "Desa Cikancung",
          eventDate: new Date("2026-11-24"),
          uploaderName: "Pengurus Desa Cikancung [DEMO]",
          categoryId: catMap["kegiatan-unit-desa"],
          authorId: unitUsers["cikancung"],
          villageUnitId: unitMap["cikancung"],
          status: "APPROVED",
          moderatedById: adminKecamatan.id,
          moderatedAt: new Date(),
          publishedAt: new Date("2026-11-24"),
          viewCount: 54,
          isFeatured: true,
          isDemo: true,
        },
        {
          title: "[DEMO] Pelatihan Kewirausahaan & Pemasaran Digital Pemuda Desa Cikasungka",
          slug: "demo-pelatihan-kewirausahaan-cikasungka",
          excerpt:
            "[DEMO] Peningkatan kapasitas pelaku usaha muda desa agar mampu memasarkan produk lokal melalui platform digital.",
          content:
            "[DEMO] Karang Taruna Desa Cikasungka mengadakan lokakarya pengemasan produk UMKM dan strategi pemasaran digital bagi pemuda desa. Peserta berlatih foto produk, penyusunan katalog online, serta kolaborasi distribusi bersama layanan ANTAR KARTA.",
          coverImageUrl: "/images/demo-activity-3.svg",
          galleryJson: JSON.stringify(["/images/demo-activity-3.svg"]),
          location: "Aula Desa Cikasungka",
          eventDate: new Date("2026-11-18"),
          uploaderName: "Pengurus Desa Cikasungka [DEMO]",
          categoryId: catMap["pelatihan-pemberdayaan"],
          authorId: unitUsers["cikasungka"],
          villageUnitId: unitMap["cikasungka"],
          status: "APPROVED",
          moderatedById: adminKecamatan.id,
          moderatedAt: new Date(),
          publishedAt: new Date("2026-11-18"),
          viewCount: 41,
          isFeatured: false,
          isDemo: true,
        },
        {
          title: "[DEMO] Turnamen Bola Voli Pemuda Antar-RW Desa Ciluluk (Menunggu Moderasi)",
          slug: "demo-turnamen-voli-ciluluk-pending",
          excerpt:
            "[DEMO] Usulan publikasi kegiatan olahraga Karang Taruna Desa Ciluluk yang masuk antrean persetujuan Admin Kecamatan.",
          content:
            "[DEMO] Artikel contoh ini berstatus PENDING (menunggu persetujuan Admin Kecamatan) untuk mendemonstrasikan alur moderasi publikasi Unit Desa.",
          coverImageUrl: "/images/demo-activity-1.svg",
          location: "Lapangan Desa Ciluluk",
          eventDate: new Date("2026-12-10"),
          uploaderName: "Pengurus Desa Ciluluk [DEMO]",
          categoryId: catMap["olahraga"],
          authorId: unitUsers["ciluluk"],
          villageUnitId: unitMap["ciluluk"],
          status: "PENDING",
          isDemo: true,
        },
      ],
    });
  }

  // 9. Seed DEMO Galleries
  const existingGalleries = await prisma.gallery.count();
  if (existingGalleries === 0) {
    await prisma.gallery.create({
      data: {
        title: "[DEMO] Rapat Koordinasi 9 Unit Desa Karang Taruna Cikancung",
        slug: "demo-rakor-9-unit-desa",
        category: "Dokumentasi kecamatan",
        description: "[DEMO] Dokumentasi rapat koordinasi program kerja dan sinkronisasi portal 9 desa.",
        coverUrl: "/images/demo-activity-1.svg",
        eventDate: new Date("2026-12-01"),
        status: "APPROVED",
        isDemo: true,
        items: {
          create: [
            { mediaType: "PHOTO", url: "/images/demo-activity-1.svg", caption: "[DEMO] Sesi pembukaan rakor kecamatan", sortOrder: 1 },
            { mediaType: "PHOTO", url: "/images/demo-activity-2.svg", caption: "[DEMO] Diskusi perwakilan unit desa", sortOrder: 2 },
          ],
        },
      },
    });

    await prisma.gallery.create({
      data: {
        title: "[DEMO] Bakti Sosial & Kerja Bakti Pemuda Desa Hegarmanah",
        slug: "demo-baksos-hegarmanah",
        category: "Kegiatan sosial",
        description: "[DEMO] Dokumentasi gotong royong pemuda bersama masyarakat Desa Hegarmanah.",
        coverUrl: "/images/demo-activity-2.svg",
        eventDate: new Date("2026-11-20"),
        villageUnitId: unitMap["hegarmanah"],
        status: "APPROVED",
        isDemo: true,
        items: {
          create: [
            { mediaType: "PHOTO", url: "/images/demo-activity-2.svg", caption: "[DEMO] Kerja bakti lingkungan desa", sortOrder: 1 },
            { mediaType: "PHOTO", url: "/images/demo-activity-3.svg", caption: "[DEMO] Penyerahan bantuan sosial warga", sortOrder: 2 },
          ],
        },
      },
    });
  }

  // 10. Seed DEMO Events
  const existingEvents = await prisma.event.count();
  if (existingEvents === 0) {
    await prisma.event.createMany({
      data: [
        {
          title: "[DEMO] Musyawarah Kerja & Evaluasi Program 9 Unit Desa",
          slug: "demo-musyawarah-kerja-kecamatan",
          description: "[DEMO] Agenda pertemuan rutin pengurus kecamatan bersama ketua dan sekretaris dari 9 Karang Taruna Unit Desa.",
          eventDate: new Date("2026-12-20T09:00:00+07:00"),
          timeRange: "09.00 - 13.00 WIB",
          location: "Aula Kecamatan Cikancung",
          organizer: "Karang Taruna Kecamatan Cikancung",
          category: "Rapat & Koordinasi",
          creatorId: adminKecamatan.id,
          status: "APPROVED",
          isDemo: true,
        },
        {
          title: "[DEMO] Bakti Sosial Kesehatan & Donor Darah Pemuda Cikancung",
          slug: "demo-donor-darah-pemuda-cikancung",
          description: "[DEMO] Kegiatan sosial kemanusiaan terbuka untuk masyarakat umum di wilayah Kecamatan Cikancung.",
          eventDate: new Date("2026-12-27T08:00:00+07:00"),
          timeRange: "08.00 - 12.00 WIB",
          location: "GOR / Halaman Kantor Kecamatan Cikancung",
          organizer: "Bidang Sosial & Lingkungan",
          category: "Sosial dan Kemasyarakatan",
          creatorId: adminKecamatan.id,
          status: "APPROVED",
          isDemo: true,
        },
        {
          title: "[DEMO] Pelatihan Administrasi & Jurnalistik Warga Unit Desa",
          slug: "demo-pelatihan-jurnalistik-mandalasari",
          description: "[DEMO] Workshop peliputan kegiatan dan penulisan berita desa bagi admin unit Karang Taruna.",
          eventDate: new Date("2027-01-05T13:00:00+07:00"),
          timeRange: "13.00 - 16.00 WIB",
          location: "Balai Desa Mandalasari",
          organizer: "Karang Taruna Desa Mandalasari",
          category: "Pelatihan dan Pemberdayaan",
          villageUnitId: unitMap["mandalasari"],
          creatorId: unitUsers["mandalasari"],
          status: "APPROVED",
          isDemo: true,
        },
      ],
    });
  }

  // 11. Seed DEMO Complaints
  const existingComplaints = await prisma.complaint.count();
  if (existingComplaints === 0) {
    const c1 = await prisma.complaint.create({
      data: {
        ticketNumber: "ADU-CKC-2026-0001",
        reporterName: "Warga Contoh [DEMO]",
        reporterWhatsapp: "6281200001111",
        villageId: villageMap["cikancung"],
        category: "Infrastruktur dan Fasilitas Umum",
        title: "[DEMO] Usulan Perbaikan Penerangan Jalan Umum Dekat Pertigaan Desa",
        description: "[DEMO] Lampu PJU di pertigaan jalan menuju balai desa padam sejak beberapa hari terakhir sehingga cukup gelap pada malam hari.",
        incidentLocation: "Pertigaan Jalan Desa Cikancung RW 03 [DEMO]",
        privacyMode: "TERBUKA",
        status: "SEDANG_DITINDAKLANJUTI",
        isDemo: true,
      },
    });
    await prisma.complaintStatusHistory.createMany({
      data: [
        { complaintId: c1.id, status: "MENUNGGU_VERIFIKASI", note: "Laporan masuk melalui Portal Digital.", changedBy: "Sistem" },
        { complaintId: c1.id, status: "DITERIMA", note: "[DEMO] Laporan diverifikasi oleh Admin Pengaduan.", changedBy: "Admin Pengaduan [DEMO]" },
        { complaintId: c1.id, status: "SEDANG_DITINDAKLANJUTI", note: "[DEMO] Diteruskan ke pihak desa dan dinas terkait untuk pengecekan PJU.", changedBy: "Admin Pengaduan [DEMO]" },
      ],
    });

    const c2 = await prisma.complaint.create({
      data: {
        ticketNumber: "ADU-CKC-2026-0002",
        reporterName: "Pelapor Rahasia [DEMO]",
        reporterWhatsapp: "6281200002222",
        villageId: villageMap["ciluluk"],
        category: "Ketenagakerjaan",
        title: "[DEMO] Aspirasi Pelatihan Kerja Pemuda Putus Sekolah (Rahasia)",
        description: "[DEMO] Contoh pengaduan dengan mode RAHASIA. Identitas dan isi lengkap hanya dapat dilihat oleh petugas berwenang.",
        incidentLocation: "Desa Ciluluk [DEMO]",
        privacyMode: "RAHASIA",
        status: "MENUNGGU_VERIFIKASI",
        isDemo: true,
      },
    });
    await prisma.complaintStatusHistory.create({
      data: { complaintId: c2.id, status: "MENUNGGU_VERIFIKASI", note: "Laporan rahasia diterima sistem.", changedBy: "Sistem" },
    });
  }

  // 12. Seed DEMO ANTAR KARTA Drivers, Customer, Orders
  const existingDrivers = await prisma.driver.count();
  if (existingDrivers === 0) {
    const d1 = await prisma.driver.create({
      data: {
        fullName: "Driver Pemuda 01 [DEMO]",
        whatsapp: "6281300000001",
        vehicleType: "Motor",
        plateNumber: "D 0001 DEMO",
        area: "Cikancung - Cikasungka - Ciluluk",
        status: "TERSEDIA",
        photoUrl: "/images/avatar-placeholder.svg",
        isActive: true,
        isDemo: true,
      },
    });
    await prisma.driver.create({
      data: {
        fullName: "Driver Pemuda 02 [DEMO]",
        whatsapp: "6281300000002",
        vehicleType: "Motor",
        plateNumber: "D 0002 DEMO",
        area: "Hegarmanah - Mandalasari - Cihanyir",
        status: "TERSEDIA",
        photoUrl: "/images/avatar-placeholder.svg",
        isActive: true,
        isDemo: true,
      },
    });

    const cust = await prisma.customer.create({
      data: {
        name: "Pelanggan Contoh [DEMO]",
        whatsapp: "6281400000001",
        address: "Kampung Contoh RT 01/02 Desa Cikancung [DEMO]",
      },
    });

    const order1 = await prisma.deliveryOrder.create({
      data: {
        orderCode: "AK-202612-0001",
        customerId: cust.id,
        driverId: d1.id,
        serviceType: "ANTAR_BARANG",
        pickupAddress: "Pasar Cikancung [DEMO]",
        destinationAddress: "Desa Mekarlaksana RW 04 [DEMO]",
        distanceKm: 4.5,
        weightKg: 8,
        itemDescription: "[DEMO] Paket sembako dan perlengkapan rumah tangga",
        distanceFee: 20000, // CEILING(4.5/3)*10000 = 20000
        weightFee: 0, // <= 10kg
        totalServiceFee: 20000,
        notes: "[DEMO] Data pesanan contoh awal",
        orderSource: "WEBSITE",
        status: "SELESAI",
        isDemo: true,
      },
    });

    await prisma.deliveryTransaction.create({
      data: {
        orderId: order1.id,
        amountPaid: 20000,
        paymentMethod: "TUNAI",
        paymentStatus: "LUNAS",
        paidAt: new Date(),
        recordedBy: "Koordinator ANTAR KARTA [DEMO]",
        notes: "[DEMO] Pembayaran tunai saat pengantaran selesai",
      },
    });
  }

  console.log("Seeding selesai dengan sukses!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

