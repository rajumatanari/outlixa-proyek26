# STRONEX --- Complete UI/UX Redesign & Rebranding Guide

> **Project team:** ROOT SQUAD\
> **Product name:** STRONEX\
> **Project type:** Point of Sale (POS) / Multi-Outlet Business
> Management SaaS\
> **Objective:** Complete visual redesign and global rebranding of the
> existing Stronex project without breaking existing features, business
> logic, data, or workflows.

------------------------------------------------------------------------

## 1. Project Brief

Redesign the existing POS website currently branded as **Stronex** into
a new product named **STRONEX**. This is a complete product-wide
redesign, not a one-page landing-page makeover.

The supplied screenshots show examples of the current application:

1.  The authenticated application, including the sidebar, reports,
    financial summary cards, and subscription-expired notice.
2.  The public landing page, including its navigation, hero section,
    calls to action, and dashboard preview.

Use these screenshots only to understand the current product structure
and its existing visual condition. **Do not copy the old visual
design.** The redesign must establish a new, coherent visual system
across every route and screen.

### Main goals

-   Replace every user-facing occurrence of **Stronex** with
    **STRONEX**.
-   Create a bright, polished, modern, premium SaaS appearance.
-   Make the product feel like a cohesive, production-ready POS
    platform.
-   Improve visual hierarchy, spacing, typography, navigation,
    responsiveness, and usability.
-   Create an impressive but lightweight 3D shop experience on the
    public Home page.
-   Introduce a floating pill-style navigation system where appropriate.
-   Use GSAP, Motion, and Lenis intentionally, without making the
    interface slow or distracting.
-   Preserve all existing functionality and integrate the new design
    with the actual application.

------------------------------------------------------------------------

## 2. Non-Negotiable Implementation Rules

1.  **Inspect the existing codebase before changing it.** Identify the
    framework, routing system, styling approach, component library,
    state management, API layer, authentication, database integration,
    and current folder structure.
2.  Do not assume a framework, package manager, or architecture. Follow
    the project's existing conventions unless a change is necessary and
    justified.
3.  Do not rebuild the application as a static mockup. All existing
    working features must remain functional.
4.  Do not remove, rename, or alter database fields, API contracts,
    business rules, permissions, or transaction logic just to make the
    redesign easier.
5.  Do not replace real data with hardcoded demo values in authenticated
    pages.
6.  Keep existing routes working. If a route or feature exists in the
    current project, include it in the redesign.
7.  Audit the entire codebase for the old brand name, not only visible
    headings. Update user-facing branding in page titles, metadata,
    navigation, login/register screens, empty states, notifications,
    emails/templates if present, and other UI copy.
8.  Preserve third-party service configuration, environment variables,
    authentication flows, and payment/subscription integrations.
9.  Do not expose secrets, API keys, credentials, or environment
    variable values in source code or documentation.
10. Avoid unnecessary dependency upgrades or a full architecture
    rewrite.
11. If a feature is incomplete or broken before the redesign, document
    it instead of silently pretending it works.
12. Implement the redesign in reusable components and shared design
    tokens. Avoid page-specific CSS patches that create inconsistent
    results.

------------------------------------------------------------------------

## 3. Brand Direction

### Brand identity

-   **Product:** STRONEX
-   **Team / creator credit:** ROOT SQUAD
-   **Product category:** Smart POS and business management platform.
-   **Brand personality:** Confident, modern, efficient, clear,
    trustworthy, and approachable.
-   **Suggested short tagline:** "One Platform. Every Transaction."
-   **Suggested Indonesian tagline:** "Kelola Bisnis, Lebih Cerdas."

Use STRONEX consistently as the product name. ROOT SQUAD should appear
as the team/creator identity where appropriate, such as an About section
or footer---not as a replacement for the product name.

### Brand replacement checklist

Search the entire repository for variations such as:

-   `Stronex`
-   `stronex`
-   `STRONEX`
-   `Toko Demo Stronex`
-   Old logo text, alt text, page metadata, descriptions, and branding
    constants.

Replace user-facing brand references with STRONEX. Update the
logo/wordmark and favicon if the project contains them. Do not blindly
rename internal identifiers, database tables, API endpoints, or
historical records if doing so could break compatibility. Internal
technical identifiers can remain until a safe migration is explicitly
planned.

------------------------------------------------------------------------

## 4. Visual Design System

### Overall art direction

Create a **bright, elegant, modern SaaS interface** with a distinctive
identity. The design should feel spacious and premium without looking
empty, overly playful, or like a generic admin template.

Use:

-   Soft neutral backgrounds.
-   White or near-white surfaces.
-   Deep navy/ink typography for strong contrast.
-   A confident blue-violet primary accent.
-   A restrained teal accent for positive states and selected
    highlights.
-   Subtle gradients for emphasis, not as a background for every
    element.
-   Delicate borders and soft, realistic shadows.
-   Consistent corner radii.
-   Clear spacing and alignment.
-   Carefully designed hover, focus, active, loading, and disabled
    states.

Suggested starting palette (adjust after inspecting the existing logo
and contrast):

  -----------------------------------------------------------------------
  Token                   Suggested value         Usage
  ----------------------- ----------------------- -----------------------
  Primary                 `#625BEB`               Primary buttons,
                                                  selected navigation,
                                                  key actions

  Primary dark            `#4842C8`               Hover and pressed
                                                  states

  Accent teal             `#13A58B`               Positive metrics,
                                                  highlights

  Ink                     `#172033`               Main headings and
                                                  important text

  Text secondary          `#667085`               Supporting text

  App background          `#F6F7FB`               Main application canvas

  Surface                 `#FFFFFF`               Cards, panels, menus

  Border                  `#E7EAF1`               Dividers and subtle
                                                  outlines

  Success                 `#159A72`               Success states

  Warning                 `#D99020`               Warnings

  Danger                  `#D94B61`               Errors and destructive
                                                  actions
  -----------------------------------------------------------------------

These are starting tokens, not a requirement to use every value
unchanged. Maintain accessible text contrast.

### Typography

-   Use a modern, highly readable sans-serif typeface.
-   Suitable options include **Inter**, **Plus Jakarta Sans**, or an
    existing project font that fits the direction.
-   Establish a consistent type scale for display headings, page titles,
    section headings, body text, labels, and helper text.
-   Avoid excessive font weights and oversized text in dense admin
    pages.
-   Use tabular numerals for financial values and data tables where
    supported.

### Components

Create a consistent component language for:

-   Buttons: primary, secondary, outline, ghost, danger, icon-only.
-   Inputs: text, number, search, date, select, textarea.
-   Cards and metric summaries.
-   Tables, pagination, sorting, and filters.
-   Badges and status indicators.
-   Tabs and segmented controls.
-   Dropdowns, popovers, and command menus.
-   Modals and confirmation dialogs.
-   Toast notifications and inline alerts.
-   Tooltips.
-   Skeleton loaders and empty states.
-   Breadcrumbs.
-   Charts and data visualizations.
-   Form validation and error messages.

Every component must have coherent hover, focus-visible, active,
disabled, loading, and error states where relevant.

------------------------------------------------------------------------

## 5. Global Layout and Navigation

### Public website navigation

Create a polished floating pill navbar:

-   Rounded capsule/pill container.
-   Clear STRONEX brand mark on the left.
-   Navigation links centered or grouped neatly.
-   Login and primary CTA on the right.
-   Subtle translucent surface, border, and shadow.
-   Comfortable spacing and touch targets.
-   Sticky behavior with a refined transition when scrolling.
-   Responsive mobile navigation that does not overflow.

Suggested public navigation: - Home - Fitur - Solusi - Harga - Tentang

Actions: - Masuk - Mulai Gratis

Only include destinations that exist or are implemented. Do not create
dead links.

### Authenticated application navigation

Redesign the admin interface as a coherent application shell:

-   A clean, responsive sidebar or collapsible navigation rail on
    desktop.
-   A compact top bar for page context, search if supported,
    notifications if supported, and profile actions.
-   Clear active navigation states.
-   Logical menu grouping and hierarchy.
-   Mobile-friendly drawer navigation.
-   Breadcrumbs for deeper pages where useful.
-   Consistent page header with title, description, and contextual
    actions.

The authenticated application does not need to force the public floating
navbar pattern into every screen. Use the floating pill concept for
public navigation and selectively for compact controls where it improves
usability. Prioritize efficient navigation in operational POS screens.

### Navigation groups to preserve where present

-   Dashboard
-   Transaksi
-   Produk & Stok
-   Laporan & Keuangan
-   Pengaturan
-   Profil
-   Billing / Langganan
-   Keluar

Preserve existing submenu structure and permission-based visibility. Do
not show menu items that a user is not authorized to access.

------------------------------------------------------------------------

## 6. Public Home Page --- Signature Experience

The Home page should be the visual highlight of STRONEX.

### Hero section

Create a strong, memorable hero layout:

-   Clear headline explaining the value of STRONEX.
-   Short supporting copy in natural Indonesian.
-   Primary CTA: "Mulai Gratis" or the existing equivalent.
-   Secondary CTA: "Lihat Fitur" or "Lihat Harga" if the destination
    exists.
-   Small trust/value indicators only when factually supported.
-   Strong visual focus on the 3D shop illustration.

Suggested headline direction:

**"Satu Platform untuk Mengelola Seluruh Bisnis."**

Supporting copy direction:

"Kelola transaksi, produk, stok, pembelian, dan laporan bisnis dalam
satu sistem POS yang terintegrasi."

Do not claim unsupported capabilities, customer counts, uptime,
integrations, or performance statistics.

### Lightweight 3D shop visual

Build a tasteful 3D/isometric shop scene as the hero's signature visual.

Visual ideas: - A small modern retail shop or mini market. - Shelves,
counter, product packages, cashier/POS terminal, and subtle
brand-colored details. - Floating UI panels showing illustrative sales,
inventory, or transaction summaries. - Soft floor shadow and depth. -
Gentle parallax or pointer-responsive movement on desktop. - Small idle
animation, such as subtle floating UI cards or a gentle camera movement.

Implementation guidance:

1.  First inspect the existing rendering stack and dependencies.
2.  Prefer a lightweight solution that fits the current stack.
3.  If using Three.js or React Three Fiber, keep geometry, materials,
    lights, and draw calls modest.
4.  Use optimized low-poly/isometric geometry or a carefully prepared 3D
    asset.
5.  Avoid large textures, excessive particles, heavy post-processing,
    and complex real-time shadows.
6.  Lazy-load the 3D scene and provide a visually attractive static
    fallback.
7.  Pause or reduce animation when the scene is off-screen or the tab is
    inactive where practical.
8.  Support mobile devices with a simplified scene or static
    illustration.
9.  Respect `prefers-reduced-motion`.
10. The 3D scene must never block the main heading, CTA, or initial page
    interaction.

The scene should feel premium and alive, not like a heavy game.

### Home page sections

Create a consistent narrative flow. Include sections that match actual
product capabilities:

1.  Hero with 3D shop scene.
2.  Product/dashboard preview.
3.  Main feature overview.
4.  Workflow explanation: transaksi → stok → laporan.
5.  Feature details for products, inventory, purchasing, and finance, if
    supported.
6.  Multi-user / role-access explanation, if supported.
7.  Benefits for business owners.
8.  Pricing section using actual plan data if available.
9.  FAQ based on real product behavior.
10. Final CTA.
11. Footer with STRONEX branding and ROOT SQUAD credit.

Avoid excessive sections that repeat the same message. Keep the page
focused and conversion-oriented.

------------------------------------------------------------------------

## 7. Full Application Redesign Scope

Redesign all existing application routes---not only the screenshot
examples. Start by generating a route inventory from the actual
codebase, then map every route to the new design system.

The following are expected areas based on the visible product structure.
Treat them as a checklist to verify against the real project.

### Dashboard

-   Clear overview of business activity.
-   Metric cards with readable labels and values.
-   Useful sales and transaction charts where data exists.
-   Recent transactions and low-stock summaries if supported.
-   Consistent date range filters.
-   Useful loading, empty, and error states.
-   Avoid displaying fabricated statistics.

### Transaksi / POS

-   Fast, clear transaction workflow.
-   Product search and category filtering.
-   Readable cart and totals.
-   Clear quantity and price controls.
-   Payment method and checkout flow consistent with existing logic.
-   Clear success and receipt states.
-   Optimize for keyboard, touch, and common cashier workflows.
-   Keep the interface efficient; avoid decorative animation during
    checkout.

### Produk & Stok

-   Product listing and search.
-   Category and stock filters.
-   Product creation/edit forms.
-   Product details and variants if supported.
-   Stock status badges.
-   Stock adjustment/history if supported.
-   Clear low-stock indicators.
-   Bulk actions only if already supported.

### Pembelian

-   Purchase listing and detail.
-   Supplier information if supported.
-   Purchase creation/edit workflow.
-   Purchase status and payment information.
-   Clear stock impact and totals.
-   Preserve existing purchase calculations and records.

### Laporan Penjualan

-   Date range selection.
-   Sales summary.
-   Charts and tables.
-   Useful filtering and export actions if available.
-   Clear distinction between gross sales, discounts, and net sales
    according to existing definitions.

### Laporan Pembelian

-   Purchase summary and history.
-   Date filters.
-   Supplier and status filters where supported.
-   Clear totals and detailed records.

### Laporan Laba Rugi

The supplied screenshot shows: - Net sales. - HPP / cost of goods
sold. - Gross profit. - Operating expenses. - Net profit. - Estimated
inventory value. - Operating expenses by category. - Estimated cash
flow.

Preserve the current business definitions and calculations. Make
unavailable values clearly distinguishable from zero. For example, do
not display a dash or zero interchangeably when they mean different
things.

### Biaya Operasional

-   Clear expense entry workflow.
-   Expense categories.
-   Date and amount.
-   Notes and supporting information if supported.
-   Category summary and period filtering.
-   Preserve existing accounting behavior.

### Pengaturan

Preserve and redesign every existing settings area, such as: -
Store/business profile. - Users and roles. - Access permissions. -
Product or transaction settings. - Subscription and billing. -
Integrations or other settings that actually exist.

### Profil and authentication

Redesign: - Login. - Registration. - Forgot/reset password. - User
profile. - Account settings. - Logout confirmation if present.

Keep authentication and security behavior unchanged.

### Billing / subscription states

The screenshot contains a subscription-expired notice. Redesign all
subscription states:

-   Active.
-   Trial.
-   Expiring soon.
-   Expired.
-   Payment pending or failed, if supported.

Make notices clear, non-intrusive, and actionable. Preserve access
restrictions and billing rules from the existing implementation. Do not
bypass subscription checks.

### Other routes

Inspect the full route list and include every additional page, modal,
drawer, and important state found in the project. No page should retain
the old design accidentally.

------------------------------------------------------------------------

## 8. Motion and Animation Strategy

Use **GSAP, Motion, and Lenis** as complementary tools, not as three
overlapping animation systems.

### GSAP

Use GSAP for: - Hero timeline and orchestrated entrance. - 3D
scene-related DOM transitions if needed. - Scroll-triggered section
reveals. - Complex coordinated sequences. - Carefully scoped decorative
interactions.

Use ScrollTrigger only where it adds value. Clean up timelines and
ScrollTriggers when components unmount.

### Motion

Use Motion (Framer Motion / Motion for React, depending on the installed
package) for: - Component-level transitions. - Hover and tap feedback. -
Modal and drawer transitions. - Tabs and segmented-control
transitions. - Layout transitions. - Small feedback animations.

Keep durations and easing consistent. Avoid animating large lists or
every element independently.

### Lenis

Use Lenis for smooth scrolling on the public marketing website if it
improves the experience.

-   Integrate it with GSAP ScrollTrigger using the recommended
    synchronization method for the installed versions.
-   Ensure there is only one scroll-management system.
-   Avoid applying smooth scrolling to critical POS workflows or dense
    admin pages if it harms usability.
-   Preserve native keyboard, touch, anchor-link, and browser navigation
    behavior.
-   Disable or simplify smooth scrolling for reduced-motion preferences
    and constrained devices.
-   Avoid scroll hijacking.

### Motion principles

-   Use motion to clarify hierarchy and interaction.
-   Keep most UI transitions short and subtle.
-   Avoid excessive parallax, bouncing, spinning, or continuous
    movement.
-   Never delay a user action just to finish an animation.
-   Do not animate financial values in a way that could make the
    displayed amount unclear.
-   Provide reduced-motion alternatives.

Suggested motion ranges: - Micro-interactions: 120--200 ms. - Small
component transitions: 180--300 ms. - Larger section transitions:
300--600 ms. - Use longer sequences only for the hero and special
storytelling moments.

------------------------------------------------------------------------

## 9. Responsive Design

The entire product must work well on:

-   Large desktop monitors.
-   Standard laptops.
-   Tablets.
-   Mobile phones.

Requirements:

-   No horizontal overflow.
-   Tables should use responsive strategies such as horizontal
    scrolling, column prioritization, or card layouts.
-   Forms must remain usable on small screens.
-   Navigation should adapt cleanly.
-   Buttons and interactive controls must have comfortable touch
    targets.
-   The 3D home visual should simplify or become static on smaller or
    weaker devices.
-   POS screens should remain practical for the actual devices used by
    cashiers.
-   Test portrait and landscape layouts where relevant.

Do not merely shrink desktop layouts. Recompose content for smaller
screens.

------------------------------------------------------------------------

## 10. Accessibility and Usability

-   Use semantic HTML.
-   Provide visible keyboard focus states.
-   Ensure adequate color contrast.
-   Label form controls correctly.
-   Do not communicate status using color alone.
-   Provide accessible names for icon-only buttons.
-   Ensure dialogs and menus support keyboard interaction.
-   Respect reduced-motion preferences.
-   Avoid tiny text and overly dense layouts.
-   Provide helpful validation and error messages.
-   Ensure the interface remains understandable without animation.

------------------------------------------------------------------------

## 11. Performance Requirements

The redesign must remain fast and responsive.

-   Reuse components and avoid unnecessary rerenders.
-   Lazy-load heavy visuals and non-critical sections.
-   Optimize images and use appropriate formats.
-   Avoid loading large 3D libraries on pages that do not need them.
-   Keep the 3D hero scene lightweight.
-   Avoid excessive blur, backdrop filters, and expensive shadows.
-   Avoid layout shifts during loading.
-   Use skeletons only when appropriate.
-   Respect the existing build and deployment setup.
-   Check browser console and network errors.
-   Avoid adding multiple libraries that solve the same problem.

Do not sacrifice transaction reliability or data correctness for visual
effects.

------------------------------------------------------------------------

## 12. Suggested Component Architecture

Adapt this to the existing project structure; do not force a rewrite.

Potential reusable components:

``` text
components/
  brand/
    StronexLogo
    BrandMark
  marketing/
    FloatingNavbar
    HeroSection
    ShopScene3D
    FeatureSection
    PricingSection
    FAQSection
    MarketingFooter
  app/
    AppShell
    Sidebar
    MobileNavigation
    Topbar
    PageHeader
    Breadcrumbs
  ui/
    Button
    Input
    Select
    Dialog
    Dropdown
    Tooltip
    Badge
    Card
    DataTable
    EmptyState
    Skeleton
    Toast
  dashboard/
    MetricCard
    SalesChart
    RecentTransactions
    InventorySummary
```

The names are illustrative. Follow existing naming conventions and avoid
duplicate components.

Create shared design tokens for colors, typography, spacing, radius,
shadows, and motion. Prefer the project's current styling approach.

------------------------------------------------------------------------

## 13. Implementation Workflow

Work in controlled phases. Do not attempt a risky, unreviewed rewrite of
the entire application.

### Phase 1 --- Audit

-   Inspect the repository and current app structure.
-   Identify all routes and page components.
-   Identify existing design tokens and shared components.
-   Identify the authentication, permission, billing, transaction,
    inventory, reporting, and API flows.
-   Search for all Stronex branding references.
-   Record existing functionality that must be preserved.
-   Identify installed animation and 3D packages before adding
    dependencies.

**Deliverable:** A concise audit and route checklist.

### Phase 2 --- Brand and design foundation

-   Establish STRONEX brand identity.
-   Create shared color, typography, spacing, radius, shadow, and motion
    tokens.
-   Update global styles.
-   Build reusable buttons, fields, cards, badges, dialogs, and
    navigation components.
-   Update the logo, favicon, metadata, and shared brand references.

**Deliverable:** A consistent design foundation.

### Phase 3 --- Public website

-   Redesign the floating pill navbar.
-   Build the new Home hero.
-   Add the lightweight 3D shop visual and fallback.
-   Build the feature, workflow, pricing, FAQ, CTA, and footer sections
    where supported.
-   Add GSAP, Motion, and Lenis interactions with performance and
    accessibility safeguards.

**Deliverable:** A complete, responsive STRONEX public website.

### Phase 4 --- Authenticated application shell

-   Redesign sidebar, topbar, page header, breadcrumbs, and mobile
    navigation.
-   Implement responsive app layout.
-   Verify permission-based menu visibility.
-   Verify subscription and billing notices.

**Deliverable:** A reusable new application shell.

### Phase 5 --- Redesign all product pages

Implement the new visual system across every existing route: -
Dashboard. - Transactions / POS. - Products and stock. - Purchases. -
Sales reports. - Purchase reports. - Profit and loss. - Operating
expenses. - Settings. - Profile. - Authentication. - Billing. - All
other routes discovered in the audit.

**Deliverable:** No remaining page using the old Stronex visual system.

### Phase 6 --- QA and polish

-   Test all routes.
-   Test all existing user workflows.
-   Test forms, filters, pagination, dialogs, tables, and actions.
-   Test permissions and subscription states.
-   Test responsive layouts.
-   Test keyboard navigation and reduced motion.
-   Check console errors and failed network requests.
-   Verify no accidental Stronex branding remains in user-facing UI.
-   Verify no business logic or data behavior was changed
    unintentionally.

**Deliverable:** A stable, polished redesign ready for review.

------------------------------------------------------------------------

## 14. Acceptance Criteria

The work is complete only when all applicable criteria are met:

### Branding

-   [ ] User-facing product branding consistently says STRONEX.
-   [ ] ROOT SQUAD is used as the team identity where appropriate.
-   [ ] Old Stronex logo and visible branding are replaced.
-   [ ] Page titles, metadata, and favicon are updated where applicable.

### Design

-   [ ] Public website has a new, coherent visual identity.
-   [ ] Floating pill navbar works on desktop and mobile.
-   [ ] Home page has a lightweight 3D shop visual or graceful fallback.
-   [ ] Authenticated app has a consistent new shell.
-   [ ] Every existing route follows the shared design system.
-   [ ] Loading, empty, error, success, and disabled states are
    designed.

### Animation

-   [ ] GSAP is used only for suitable orchestrated/scroll animations.
-   [ ] Motion is used for suitable component interactions.
-   [ ] Lenis is scoped appropriately and does not interfere with
    operational workflows.
-   [ ] Animations are smooth and do not block interactions.
-   [ ] Reduced-motion preferences are respected.

### Functionality

-   [ ] Existing authentication still works.
-   [ ] Existing roles and permissions still work.
-   [ ] Existing transaction workflows still work.
-   [ ] Product and stock workflows still work.
-   [ ] Purchase workflows still work.
-   [ ] Reports and financial calculations remain correct.
-   [ ] Billing and subscription restrictions remain intact.
-   [ ] No API contract or database behavior was unintentionally
    changed.

### Quality

-   [ ] Desktop, tablet, and mobile layouts are usable.
-   [ ] No major horizontal overflow.
-   [ ] No broken navigation or dead CTA.
-   [ ] No critical browser console errors.
-   [ ] No fabricated business data.
-   [ ] No user-facing Stronex references remain.

------------------------------------------------------------------------

## 15. Final Direction to the Coding Agent

Treat this as a **complete product redesign and rebrand**, not a
cosmetic patch.

First understand the existing project, then implement the new identity
systematically. Use the screenshots to understand the current
product---not as a design template to copy.

The result should feel like a premium, modern POS SaaS product called
**STRONEX**, built by **ROOT SQUAD**: bright, clean, confident,
responsive, and delightful to use.

The 3D shop hero should create a memorable first impression, while the
authenticated application should prioritize clarity, speed, and
operational efficiency.

**Most important:** preserve working product behavior. Redesign the
experience around the existing system; do not break the system to
achieve the design.
