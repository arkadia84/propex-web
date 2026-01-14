function TermsOfServicePage() {
  return (
    <main className="min-h-screen pb-4 mt-32 px-4 max-w-[1440px] mx-auto">
      <div className="w-full h-[100vh] lg:rounded-2xl overflow-hidden">
        <iframe
          src="/documents/terms-of-service.pdf"
          className="w-full h-full bg-white"
          title="Terms of Service"
        />
      </div>
    </main>
  );
}

export default TermsOfServicePage;

