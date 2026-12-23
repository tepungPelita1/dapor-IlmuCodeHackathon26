import AuthFlipCard from "../components/AuthFlipCard";

// Auth flip card — mula di sisi daftar, boleh flip ke log masuk.
export default function SignupPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      <AuthFlipCard
        initial="signup"
        errorMessages={{
          "1": "Pendaftaran gagal — email mungkin sudah digunakan.",
        }}
      />
    </main>
  );
}
