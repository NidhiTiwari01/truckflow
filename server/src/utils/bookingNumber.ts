export function generateBookingNumber(sequence?: number): string {
  const year = new Date().getFullYear();
  const randomNum = sequence ?? Math.floor(100000 + Math.random() * 900000);
  return `TF-${year}-${randomNum}`;
}

export function generateTransactionId(prefix = 'TXN'): string {
  const timestamp = Date.now();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}_${timestamp}_${random}`;
}
