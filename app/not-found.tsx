import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <h1 className="text-4xl font-bold text-gray-800">404 - Page Not Found</h1>
      <p className="mt-4 text-lg text-gray-600">
        Sorry, the page you are looking for does not exist.
      </p>
      <Link href="/home" className="mt-6 px-6 py-2 text-white bg-primary rounded-lg hover:bg-primary/70">
        Go back to Home
      </Link>
    </div>
  );
}
