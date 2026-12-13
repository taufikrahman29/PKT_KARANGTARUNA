export type AntarServiceType = "ANTAR_BARANG" | "JASA_BELI_BARANG" | "ANTAR_DOKUMEN";

export interface TariffConfig {
  baseRatePer3Km: number;
  freeWeightKg: number;
  extraPerKg: number;
}

export const DEFAULT_TARIFF: TariffConfig = {
  baseRatePer3Km: 10000,
  freeWeightKg: 10,
  extraPerKg: 2000,
};

export interface TariffCalculation {
  distanceKm: number;
  weightKg: number;
  distanceBlocks: number;
  extraKg: number;
  distanceFee: number;
  weightFee: number;
  totalServiceFee: number;
}

export function calculateAntarKartaTariff(
  distanceKmInput: number,
  weightKgInput: number,
  config: TariffConfig = DEFAULT_TARIFF
): TariffCalculation {
  const distanceKm = Number.isFinite(distanceKmInput) && distanceKmInput > 0 ? distanceKmInput : 0;
  const weightKg = Number.isFinite(weightKgInput) && weightKgInput > 0 ? weightKgInput : 0;

  // Rumus: CEILING(JARAK / 3) * Rp10.000
  const distanceBlocks = distanceKm > 0 ? Math.ceil(distanceKm / 3) : 0;
  const distanceFee = distanceBlocks * config.baseRatePer3Km;

  // Rumus: MAX(BERAT - 10, 0) * Rp2.000
  const extraKg = Math.max(Math.ceil(weightKg - config.freeWeightKg), 0);
  const weightFee = extraKg * config.extraPerKg;

  const totalServiceFee = distanceFee + weightFee;

  return {
    distanceKm,
    weightKg,
    distanceBlocks,
    extraKg,
    distanceFee,
    weightFee,
    totalServiceFee,
  };
}

export function getServiceTypeLabel(type: string): string {
  switch (type) {
    case "ANTAR_BARANG":
      return "Antar Barang";
    case "JASA_BELI_BARANG":
      return "Jasa Beli Barang";
    case "ANTAR_DOKUMEN":
      return "Antar Dokumen";
    default:
      return type;
  }
}

export function buildAntarKartaWhatsAppMessage(params: {
  orderCode?: string;
  customerName: string;
  customerWhatsapp: string;
  serviceType: string;
  pickupAddress: string;
  destinationAddress: string;
  distanceKm: number;
  weightKg: number;
  itemDescription: string;
  estimatedItemPrice?: number;
  notes?: string;
  distanceFee: number;
  weightFee: number;
  totalServiceFee: number;
}): string {
  const formatRp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
  const lines = [
    `*PESANAN LAYANAN ANTAR KARTA*`,
    `Karang Taruna Kecamatan Cikancung`,
    params.orderCode ? `Kode Pesanan: *${params.orderCode}*` : null,
    `--------------------------------`,
    `Nama Pelanggan: ${params.customerName}`,
    `No. WhatsApp: ${params.customerWhatsapp}`,
    `Jenis Layanan: ${getServiceTypeLabel(params.serviceType)}`,
    `Alamat Penjemputan: ${params.pickupAddress}`,
    `Alamat Tujuan: ${params.destinationAddress}`,
    `Jarak: ${params.distanceKm} KM`,
    `Berat Barang: ${params.weightKg} KG`,
    `Deskripsi Barang/Pesanan: ${params.itemDescription}`,
    params.serviceType === "JASA_BELI_BARANG" && params.estimatedItemPrice
      ? `Estimasi Harga Barang (terpisah dari ongkir): ${formatRp(params.estimatedItemPrice)}`
      : null,
    params.notes ? `Catatan: ${params.notes}` : null,
    `--------------------------------`,
    `Biaya Jarak: ${formatRp(params.distanceFee)}`,
    `Biaya Tambahan Berat: ${formatRp(params.weightFee)}`,
    `*Total Biaya Jasa: ${formatRp(params.totalServiceFee)}*`,
    params.serviceType === "JASA_BELI_BARANG"
      ? `_(Harga barang dibayar terpisah sesuai struk/kesepakatan)_`
      : null,
  ].filter(Boolean);

  return lines.join("\n");
}

