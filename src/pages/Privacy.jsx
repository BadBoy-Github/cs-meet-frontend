import { Footer } from '../components/Footer';

export const Privacy = () => {
  return (
    <div className="min-h-screen bg-white p-8 flex flex-col">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Privacy Policy</h1>
        <div className="prose text-gray-700">
          <p className="mb-4">Your privacy is important to us. This policy explains how we collect, use, and protect your data.</p>
          <h2 className="text-xl font-bold mt-6 mb-2">Data Collection</h2>
          <p className="mb-4">We collect information you provide during registration and usage of the platform.</p>
          <h2 className="text-xl font-bold mt-6 mb-2">Data Usage</h2>
          <p className="mb-4">Your data is used to provide and improve our services. We do not sell your personal information.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
};
