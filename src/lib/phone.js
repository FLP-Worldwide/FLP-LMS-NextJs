const digits = (phone) => String(phone || "").replace(/\D/g, "").slice(-10);

/** "+91 98765 43210" and "9876543210" are the same number. */
export const sameNumber = (a, b) => digits(a) === digits(b);
