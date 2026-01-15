function LearnMorePage() {
  return (
    <main className="min-h-screen pb-4 mt-32 px-4 max-w-[1440px] mx-auto">
      <div className="w-full h-[100vh] lg:rounded-2xl overflow-hidden">
        <iframe
          src="/documents/learn-more.pdf"
          className="w-full h-full bg-white"
          title="Learn More"
        />
      </div>
    </main>
  );
}

export default LearnMorePage;

