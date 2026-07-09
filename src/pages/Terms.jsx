import { Footer } from '../components/Footer';

export const Terms = () => {
  return (
    <div className="min-h-screen bg-white p-8 flex flex-col">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Terms and Conditions</h1>
        <div className="prose text-gray-700">
          <p className="mb-4">Welcome to CS Meet. By using this application, you agree to comply with and be bound by the following terms and conditions.</p>
          <h2 className="text-xl font-bold mt-6 mb-2">1. Usage</h2>
          <p className="mb-4">You agree to use this platform for lawful purposes only and respect other users.</p>
          <h2 className="text-xl font-bold mt-6 mb-2">2. Account</h2>
          <p className="mb-4">You are responsible for maintaining the confidentiality of your account credentials.</p>
          <h2 className="text-xl font-bold mt-6 mb-2">3. Privacy</h2>
          <p className="mb-4">We respect your privacy. Please review our Privacy Policy for more details.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
};
