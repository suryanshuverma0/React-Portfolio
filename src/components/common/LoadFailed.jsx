/* The API didn't answer. Unlike NotFound, this never tells search engines
   to drop the page: it exists, it just couldn't be loaded right now. */
function LoadFailed() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        <h1 className="text-title mb-3">This page didn&apos;t load</h1>
        <p className="text-body mb-6">The server is taking longer than usual. Please try again in a moment.</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    </main>
  );
}

export default LoadFailed;
