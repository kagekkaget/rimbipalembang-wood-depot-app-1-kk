/**
 * Utility Kalkulasi Kayu Depot Hutan Palembang
 * Rumus standar industri perkayuan Indonesia:
 * Kubikasi (m³) = (Tebal cm × Lebar cm × Panjang m) / 10.000
 */

export interface TimberDimension {
  thicknessCm: number;
  widthCm: number;
  lengthM: number;
}

export function calculateCbmPerPiece(thicknessCm: number, widthCm: number, lengthM: number): number {
  if (thicknessCm <= 0 || widthCm <= 0 || lengthM <= 0) return 0;
  const cbm = (thicknessCm * widthCm * lengthM) / 10000;
  return Number(cbm.toFixed(6));
}

export function calculatePiecesPerCbm(cbmPerPiece: number): number {
  if (cbmPerPiece <= 0) return 0;
  return Math.floor(1 / cbmPerPiece);
}

export function calculateTotalCbm(cbmPerPiece: number, pieces: number): number {
  return Number((cbmPerPiece * pieces).toFixed(4));
}

export function calculatePricePerPieceFromCbm(pricePerCbm: number, cbmPerPiece: number): number {
  return Math.round(pricePerCbm * cbmPerPiece);
}

export function calculatePricePerCbmFromPiece(pricePerPiece: number, cbmPerPiece: number): number {
  if (cbmPerPiece <= 0) return 0;
  return Math.round(pricePerPiece / cbmPerPiece);
}

export function formatRupiah(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) || 0 : amount;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatNumber(num: number | string, decimals: number = 2): string {
  const val = typeof num === "string" ? parseFloat(num) || 0 : num;
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
}

export function formatCbm(num: number | string): string {
  const val = typeof num === "string" ? parseFloat(num) || 0 : num;
  return `${val.toFixed(4)} m³`;
}
