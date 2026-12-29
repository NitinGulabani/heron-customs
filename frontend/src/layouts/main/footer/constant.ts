const FOOTER_LINKS = [
  {
    title: "Product",
    items: [
      { label: "Features", href: "home", hash: "features" },
      { label: "Plans", href: "home", hash: "plans" },
      { label: "Reviews", href: "home", hash: "reviews" },
      { label: "Upgrade", href: "upgrade" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "About Billaro", href: "home", hash: "about" },
      { label: "Contact Us", href: "contact" },
      { label: "Terms & Conditions", href: "terms" },
      { label: "Privacy Policy", href: "privacy" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Sign in", href: "auth.login" },
      { label: "Register", href: "auth.register" },
    ],
  },
] as const;

const FOOTER_CONTACT = {
  email: "support@billaro.in",
  website: "www.billaro.in",
} as const;

export { FOOTER_CONTACT, FOOTER_LINKS };
