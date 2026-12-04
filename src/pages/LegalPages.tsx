import { PageShellTransition } from '../components/MotionPrimitives';
import { PageMeta } from '../components/PageMeta';
import { useStore } from '../context/StoreContext';

export function PrivacyPolicyPage() {
  const { data } = useStore();
  const s = data?.settings;

  return (
    <PageShellTransition>
      <PageMeta
        title="Privacy & Enquiry Policy | Maggo Optics"
        description="Privacy, customer enquiry, and appointment request data policy for Maggo Optics, Vikaspuri, New Delhi."
      />
      <section className="py-16 sm:py-24 bg-[#FCFBF8]">
        <div className="max-w-[900px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="border-b border-[#D9D0C3] pb-6 space-y-3">
            <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
              Legal &amp; Trust · Draft for Owner Approval
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl text-[#111111]">
              Privacy &amp; Enquiry Data Policy
            </h1>
            <p className="text-xs text-[#85817B]">
              Notice: Business-specific legal clauses below are prepared as a clear baseline and
              should be reviewed and confirmed by the owner of {s?.businessName || 'MAGGO OPTICS'}{' '}
              prior to final commercial publication.
            </p>
          </div>

          <div className="space-y-6 text-[15px] leading-[1.8] text-[#191919]/85">
            <div>
              <h2 className="font-editorial text-2xl text-[#111111] mb-2">
                1. Information Submitted Through Enquiries
              </h2>
              <p>
                When you submit a product enquiry, contact message, or visit request on this
                website, we collect only the details you voluntarily provide—such as your name,
                phone number, optional email address, preferred visit window, and enquiry message.
              </p>
            </div>

            <div>
              <h2 className="font-editorial text-2xl text-[#111111] mb-2">
                2. Contact &amp; Enquiry Policy
              </h2>
              <p>
                Submitted contact details are used solely by authorised store personnel at{' '}
                {s?.businessName || 'MAGGO OPTICS'} ({s?.addressLine1 || 'A-148, A-Block, Vikaspuri'}
                ) to respond to your eyewear, lens, or showroom visit enquiries. We do not sell or
                distribute customer enquiry information to third-party marketing lists.
              </p>
            </div>

            <div>
              <h2 className="font-editorial text-2xl text-[#111111] mb-2">
                3. Appointment Request Policy
              </h2>
              <p>
                Submitting an appointment or visit request online registers your preferred date and
                service interest with the showroom team. It does not constitute an automated or
                confirmed medical appointment, nor does this website provide medical diagnosis or
                ophthalmic clinical advice.
              </p>
            </div>

            <div>
              <h2 className="font-editorial text-2xl text-[#111111] mb-2">
                4. WhatsApp Communication
              </h2>
              <p>
                Choosing to initiate a WhatsApp enquiry redirects you to WhatsApp using our store
                number ({s?.primaryPhone || '+91 97170 01091'}). Conversations on WhatsApp are
                governed by WhatsApp&apos;s own platform terms and privacy policy.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PageShellTransition>
  );
}

export function TermsPage() {
  const { data } = useStore();
  const s = data?.settings;

  return (
    <PageShellTransition>
      <PageMeta
        title="Terms & Product Enquiry Information | Maggo Optics"
        description="Terms of use and product enquiry guidelines for Maggo Optics, Vikaspuri, New Delhi."
      />
      <section className="py-16 sm:py-24 bg-[#FCFBF8]">
        <div className="max-w-[900px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="border-b border-[#D9D0C3] pb-6 space-y-3">
            <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
              Legal &amp; Trust · Draft for Owner Approval
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl text-[#111111]">
              Terms &amp; Product Enquiry Information
            </h1>
            <p className="text-xs text-[#85817B]">
              Notice: Store-specific commercial terms, return policies, or manufacturer warranty
              terms must be confirmed directly with {s?.businessName || 'MAGGO OPTICS'} in store and
              approved by the business owner before publishing final legal commitments.
            </p>
          </div>

          <div className="space-y-6 text-[15px] leading-[1.8] text-[#191919]/85">
            <div>
              <h2 className="font-editorial text-2xl text-[#111111] mb-2">
                1. Product Discovery &amp; Demonstration Showcase
              </h2>
              <p>
                This website functions as a digital eyewear discovery catalogue and showroom
                enquiry platform. Online checkout and payment processing are not offered through
                this website. Items marked as &ldquo;Showcase Demo&rdquo; represent style and
                category examples; exact frame stock, colour variants, and pricing are confirmed on
                in-store visit or WhatsApp enquiry.
              </p>
            </div>

            <div>
              <h2 className="font-editorial text-2xl text-[#111111] mb-2">
                2. Brand References
              </h2>
              <p>
                All brand names referenced on this site belong to their respective trademark
                owners. Listing a brand name reflects public retail associations and optical
                category guidance and does not imply direct manufacturer sponsorship or real-time
                inventory without store confirmation.
              </p>
            </div>

            <div>
              <h2 className="font-editorial text-2xl text-[#111111] mb-2">
                3. Store Terms &amp; In-Store Policies
              </h2>
              <p>
                Prescription lens customization, fitting timelines, and any applicable exchange or
                manufacturer warranty terms are explained transparently at our Vikaspuri showroom
                prior to order confirmation. For enquiries, please contact{' '}
                {s?.email || 'info@maggooptics.com'} or call {s?.primaryPhone || '+91 97170 01091'}.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PageShellTransition>
  );
}
