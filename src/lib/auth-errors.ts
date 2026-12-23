// No imports, so `npm test` can load it directly.

export const OFFLINE = "Tak dapat hubungi server sekarang. Semak internet anda dan cuba lagi.";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Email atau kata laluan salah.",
  email_not_confirmed:
    "Email anda belum disahkan. Buka pautan yang kami hantar ke email anda dahulu.",
  user_already_exists: "Email ini sudah berdaftar. Log masuk sahaja.",
  email_exists: "Email ini sudah berdaftar. Log masuk sahaja.",
  weak_password:
    "Kata laluan ini terlalu lemah. Guna sekurang-kurangnya 6 aksara yang sukar diteka.",
  email_address_invalid: "Alamat email ini tidak sah.",
  validation_failed: "Alamat email ini tidak sah.",
  signup_disabled: "Pendaftaran akaun baru ditutup buat masa ini.",
};

/** BM sentence for a Supabase Auth error. Anything unknown is not the user's fault. */
export function authErrorMessage(error: {
  code?: string;
  status?: number;
}): string {
  if (error.status === 429) {
    return "Terlalu banyak cubaan. Tunggu beberapa minit, kemudian cuba lagi.";
  }
  return MESSAGES[error.code ?? ""] ?? OFFLINE;
}
