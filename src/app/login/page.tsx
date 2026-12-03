import AuthFlipCard from "../components/AuthFlipCard";

// Auth flip card — depan: log masuk, belakang: daftar (toggle tanpa navigasi).
export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      <AuthFlipCard
        initial="login"
        errorMessages={{
          "1": "Email atau kata laluan tidak sah.",
        }}
      />
    </main>
  );
}
