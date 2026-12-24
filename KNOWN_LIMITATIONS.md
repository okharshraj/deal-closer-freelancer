# Deal Closer — Known Limitations (`KNOWN_LIMITATIONS.md`)

Documented transparently per project engineering rules:

1. **Razorpay Live Payments Not Yet Approved:**  
   Deal Closer requires an officially authorized Razorpay integration where funds settle directly to freelancers (Client → Razorpay → Freelancer) with zero escrow or fund-pooling. The recommended official path is **Razorpay Technology Partner + OAuth**, which requires partner registration and business-category approval. Until approved, the app runs strictly in **Test Mode**.
2. **Local Runtime Not Installed Yet:**  
   At initial workspace creation, `node`, `npm`, `pnpm`, and `git` were not installed in the host PATH. Next.js dependency installation, type checking, linting, testing, and production builds require Node.js 20+ LTS.
3. **No Automatic Watermarking in MVP:**  
   Freelancers must upload a separate watermarked preview file alongside the clean final deliverable.
4. **Email OTP Is Not a Legally Binding Digital Signature:**  
   OTP verification provides evidence of email control and recorded acceptance activity. It must not be represented as Aadhaar e-Sign, DSC, or guaranteed identity verification.
5. **Receipts Are Not Tax/GST Invoices:**  
   Verifiable receipts confirm Deal Closer workflow completion and payment references. They are not government-issued tax invoices or legally certified accounting documents.
6. **Legal & Policy Pages Are Drafts:**  
   `/privacy`, `/terms`, and refund/retention notices are initial templates requiring qualified legal review (including India's DPDP Act obligations) before real-money launch.
7. **Recurring Subscription Billing Deferred:**  
   Free/Pro plan limits are enforced server-side, but automated ₹299/month Razorpay Subscriptions / e-mandate billing is deferred until live payment approval.
8. **Manual WhatsApp Sharing Only:**  
   MVP uses `wa.me` share links rather than the WhatsApp Business API.
9. **In-Memory Fallback Rate Limiter in Dev:**  
   Single-instance dev environments use an in-memory sliding-window limiter. Multi-instance serverless production deployments should plug in a shared store (e.g., Upstash Redis / Postgres counter).
