import { Link } from 'react-router-dom';
import { PageShellTransition } from '../components/MotionPrimitives';
import { PageMeta } from '../components/PageMeta';

export function NotFoundPage() {
  return (
    <PageShellTransition>
      <PageMeta
        title="Page Not Found | Maggo Optics"
        description="The requested page could not be found on Maggo Optics."
      />
      <section className="py-28 bg-[#FCFBF8] text-center px-5">
        <div className="max-w-lg mx-auto space-y-5">
          <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">404</p>
          <h1 className="font-editorial text-5xl text-[#111111]">Page Not Found</h1>
          <p className="text-sm text-[#85817B]">
            The page you are looking for is unavailable. Continue exploring our Vikaspuri
            eyewear collections or showroom information.
          </p>
          <div className="pt-2 flex justify-center gap-4">
            <Link
              to="/"
              className="px-6 py-3 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase"
            >
              Return Home
            </Link>
            <Link
              to="/eyewear"
              className="px-6 py-3 border border-[#191919] text-[#191919] text-xs tracking-[0.14em] uppercase"
            >
              Browse Eyewear
            </Link>
          </div>
        </div>
      </section>
    </PageShellTransition>
  );
}
