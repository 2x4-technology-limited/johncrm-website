# John CRM Services

The public site lives in `johncrm-site`. The buyer portal, admin queue, billing and entitlement checks live in `johncrm`. Release the CRM changes and migrations before linking the public site to them. A static site build alone cannot accept orders.

## Operating the website service

1. A visitor enters contact details and requirements, then adds any reference material. The offer appears after the third step. USD 799 covers one responsive static page with multiple sections, external and social links, one revision and publishing to the buyer’s hosting. The buyer pays for hosting and the domain separately.
2. Creating an account stages the brief for 24 hours. The visitor must verify a new account with the same email. Existing customers go to Sales. Unclaimed uploads expire with the draft. The verified customer checks the details and explicitly submits. Only then does the review begin.
3. Each submission sends the name, email, requirements and links to `biz.johncrm@gmail.com` through the existing Resend service. The email links to the private files in [Website orders](https://admin.johncrm.com/website-orders). The customer can return to [their order](https://app.johncrm.com/g/website-orders) to read the response and track progress.
4. Allow 2 to 3 days for review. The queue flags reviews after three days. Only Global Admin can approve, ask for changes or decline. A request for changes or a decline requires a message. Resubmission preserves the earlier brief and requires a fresh decision. These changes happen before purchase and do not consume the design revision.
5. After approval the owner prepares a new Standard workspace for website chat and pays once in Stripe. The server checks the latest approved version, workspace owner, amount and currency. Wait for the order to show **Paid**. A browser return by itself never confirms a payment.
6. Sales or Global Admin can read the brief, copy the WebChat embed for a paid order, arrange the revision, publish and verify the page on the buyer’s hosting. Enter the final HTTPS address, record whether the revision was used and confirm delivery once. Record the actual published origin, including any www prefix.
7. New website briefs carry the `plus14` offer from the public form. Verified payment gives the buyer one code by email and on the order page. Only the buyer can redeem it for the website workspace, either on the order page or in the plan picker before checkout. The default redemption deadline is 30 days after confirmed delivery. Earlier orders retain their original automatic WebChat trial, including orders still under review or awaiting payment.
8. The 14 days of Plus begin when both redemption and delivery are complete. The workspace receives 5,000 shared AI credits once, up to five seats and 2 GB of storage. No card or automatic renewal is required. A confirmed paid subscription replaces an unused code, a pending claim or the rest of an active promotion immediately. Starter leaves WebChat inactive.
9. In [Website orders](https://admin.johncrm.com/website-orders), Sales and Global Admin can filter by code status and check the order history. Only Global Admin can revoke or replace an unused code or extend its deadline. Record the reason privately. Replacing a code keeps the same deadline. A dispute suspends the offer and a full refund disables it. Reinstatement preserves the original dates and remaining credits. Partial refunds alone leave the offer in place.

Each brief can include one PDF, up to six JPG, PNG or WebP images and eight reference links. The limit is 5 MB per file and 20 MB in total. The server checks the content before storing it. Files are available through authenticated downloads. Never ask buyers to include passwords or private customer data.

For email problems, open the order history in Global Admin. Retry only a confirmed failure. If a send has an uncertain result, check Resend and record the receipt when confirmed. Leave unconfirmed results for investigation. The queue works independently of email delivery.

## Other services

* **John CRM** links Starter, Plus and Pro to `/g/login?register=true&plan=<plan>&interval=<month|year>` on the configured CRM origin. A selection is a preference. After registration or sign-in, the buyer creates or selects a workspace, reviews its name, plan, interval and USD total, then pays via Stripe or finishes setup for free. One subscription covers one workspace. Live tools require activation. After verified payment the owner can continue guided setup. New workspaces use manual replies until AI is enabled. Enterprise goes to Sales.
* **Workspace billing** at `/g/billing` lets owners and invited billing managers select a workspace, manage payments and view receipts and invoices. A billing invitation grants no CRM access and uses no seat. Owners choose **Open workspace billing** to change plans, cancel or resume renewal in **Workspace → Workspace Billing**. Stripe provides subscription invoices. **Create invoice** applies to eligible AI credit purchases only.
* **Airbnb** links from the guide to `/services/airbnb/#plans`. The Plus and Pro buttons add `profile=hospitality` to the signup flow. Calendar availability, private guest guides and guest requests are shown separately from reservation messaging, which needs an approved Hospitable connection.
* **Kitchens** sends new enquiries to Sales with either Australia or Hong Kong selected. Confirm the actual venue with the buyer. Global Admin must record that market on an Enterprise workspace to activate the module. Existing eligible customers retain their access. Unpaid setup drafts can continue as Standard and are distinct from active kitchens.

## Release checks

* Run the normal CRM migration process on PostgreSQL 16 or newer. Review the legacy restaurant snapshot in `0472_kitchen_access` and order storage in `0473_website_orders`. The latter stores uploads in Postgres. Include them in capacity and backup planning.
* Apply `0501_website_plus_codes` and deploy the CRM before publishing the form that sends `offer=plus14`. The CRM and mail worker must share the same stable server-side `WEBSITE_CODE_SECRET` (or the existing `SESSION_SECRET` fallback). Changing the effective secret invalidates copies of outstanding codes. Never put these secrets in the site build.
* Check `APP_URL`, `ADMIN_ORIGIN` and the self signup switch in Global Admin launch controls. Verify `RESEND_API_KEY` and the sender configured by `EMAIL_FROM`. Keep credentials on the server. Confirm that staff can open the links from the correct admin origin.
* The public build defaults to `https://app.johncrm.com`. Use `VITE_CRM_ORIGIN` only when targeting a different CRM build. The production draft endpoint accepts the HTTPS origins for `johncrm.com` and `www.johncrm.com`. Allow multipart requests up to 21 MB through the proxy to cover the form and its attachments.
* Check `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and the signed endpoint `POST /api/billing/webhook`. Keep the existing billing subscriptions and events. Include completed and expired Checkout sessions, delayed success and failure, refunds and disputes as enumerated in `server/routes/billing.ts`. Website Checkout uses a fixed inline price of 79,900 USD cents in payment mode. It requires no new recurring price.
* Confirm the six active USD subscription prices below in the target Stripe account. Monthly AI credit allowances are 2,500 for Starter, 10,000 for Plus and 50,000 for Pro, including on annual subscriptions. Local tests use a simulated provider and cannot verify the connected account or provider delivery.
* Verify the CRM and admin builds together in the normal Dev approval flow before publishing the public pages. The production environment has not been modified.

| Plan | Monthly | Yearly | Stripe lookup keys |
| :--- | ---: | ---: | :--- |
| Starter | USD 59 | USD 590 | `johncrm_starter_usd_month_2026`, `johncrm_starter_usd_year_2026` |
| Plus | USD 79 | USD 790 | `johncrm_plus_usd_month_2026_v3`, `johncrm_plus_usd_year_2026_v3` |
| Pro | USD 479 | USD 4,788 | `johncrm_pro_usd_month_2026`, `johncrm_pro_usd_year_2026` |

## Reproduce the browser journey

Use a local shell in the site checkout with both projects installed, the CRM test database available and Chromium installed for Playwright. The following PowerShell commands use temporary output and ports 46327 through 46330. The browser test is opt in. Without the build path it skips to avoid relying on a sibling checkout.

The test requires the Plus offer by default. It compares the emailed code with the buyer’s order, redeems before checkout and checks that delivery activates the 5,000 credits. Set `JOHNCRM_LOCAL_SERVICES_LEGACY=1` only when testing a previous site build that still advertises the automatic WebChat trial.

```powershell
$build = Join-Path ([IO.Path]::GetTempPath()) ("johncrm-services-" + [guid]::NewGuid())
$oldOrigin = $env:VITE_CRM_ORIGIN
$oldSite = $env:JOHNCRM_LOCAL_SERVICES_BUILD
Push-Location
try {
    $env:VITE_CRM_ORIGIN = "http://127.0.0.1:46328"
    & .\node_modules\.bin\vite.cmd build --outDir $build
    if ($LASTEXITCODE) { throw "Site build failed" }
    Set-Location ..\johncrm
    $env:JOHNCRM_LOCAL_SERVICES_BUILD = $build
    npm run --silent test:server -- --exact website-service-browser
    if ($LASTEXITCODE) { throw "Journey failed" }
} finally {
    $env:VITE_CRM_ORIGIN = $oldOrigin
    $env:JOHNCRM_LOCAL_SERVICES_BUILD = $oldSite
    Pop-Location
}
```

The test uses a disposable database, a local email transport, test accounts, simulated Checkout and signed local webhook events. To capture screens with synthetic data, set `JOHNCRM_LOCAL_SERVICES_SCREENSHOTS` to a temporary output folder. No paid AI evaluation is required.

## Local verification record

The public build passed 119 tests. Both projects passed TypeScript checks. All 330 targeted server tests across 23 suites passed, as did the separate browser journey and all 20 onboarding checks. The CRM architecture, translations, design tokens and dark theme checks passed. Chromium covered seven viewport sizes, including touch gestures, reduced motion and the Sales enquiry payloads. WebKit verified the form and file transfer at five widths. Provider requests used local fixtures.

The CRM checkout at `a17da3931` already reports the following issues. No new exceptions were added.

* The admin channel layout test expects five cards and sees six on both desktop and mobile. The other 20 selected admin checks passed.
* The menu label test is sensitive to Windows line endings. A copy using LF passed all 1,021 library checks.
* The John check reports 80 findings and the record scoping check flags five existing files. A comparison against the original checkout showed no added findings.

The Kitchen, onboarding, pricing, static route and duty registry checks were updated for the new rules. Supporting fixtures supply local Google login settings, a time zone and seat allowance, and the registered analytics handlers. The analytics collector clears expired request counters on incoming traffic so the website email worker remains in the existing duty registry.

## Implementation audit

The paths in the first four rows are relative to the public site. The remaining paths are relative to the CRM.

| Requirement | Evidence |
| :--- | :--- |
| Four Services and four direct links on desktop and mobile | `src/app/components/ProductMenu.tsx` lines 80 to 138, `tests/pages-fallback.test.mjs` |
| Photography, scroll effects, buttons, swipes and reduced motion | `src/app/services/presentation.tsx` lines 22 to 124, `ServicePage.tsx` lines 10 to 61, `Website.tsx` lines 6 to 109 and `src/styles/services.css` |
| CRM capabilities, Airbnb plans and Kitchen limits | `src/app/services/ServicePage.tsx` lines 63 to 367, `tests/pricing-copy.test.mjs` |
| Contact, requirements, uploads, links, offer and account handoff | `src/app/services/Website.tsx` from line 123, verified by the CRM browser journey |
| Verified ownership, private files, Sales notifications and version history | `server/__tests__/website-orders.test.ts` and `server/services/websites/mail.ts` lines 100 to 217 |
| Global Admin decisions, Sales access and delivery | `server/routes/website-orders.ts` lines 112 to 135, `server/__tests__/website-service-browser.test.ts` |
| Single payment, delayed confirmation, refunds, disputes and trial quotas | `server/__tests__/website-orders.test.ts` lines 279 to 445 and the upgrade case from line 487 |
| Hospitality selection and all four subscription choices | `server/__tests__/website-service-browser.test.ts` from line 393, `server/services/workspace-plan-catalog.ts` |
| Enterprise venue restriction and existing customers | `server/__tests__/kitchen-access-migration.test.ts`, `server/__tests__/self-serve-kitchen.test.ts` and both markets in the browser journey |
