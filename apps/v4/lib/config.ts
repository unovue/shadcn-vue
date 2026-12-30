export const siteConfig = {
  name: 'shadcn/vue',
  url: 'https://shadcn-vue.com',
  ogImage: 'https://shadcn-vue.com/og.jpg',
  description:
    'A set of beautifully-designed, accessible components and a code distribution platform. Works with your favorite frameworks. Open Source. Open Code.',
  links: {
    twitter: 'https://twitter.com/unovue',
    github: 'https://github.com/unovue/shadcn-vue',
    sponsor: 'https://opencollective.com/unovue',
  },
  navItems: [
    {
      href: '/',
      label: 'Home',
    },
    {
      href: '/docs/installation',
      label: 'Docs',
    },
    {
      href: '/docs/components',
      label: 'Components',
    },
    {
      href: '/blocks',
      label: 'Blocks',
    },
    {
      href: '/charts/area',
      label: 'Charts',
    },
    {
      href: '/docs/directory',
      label: 'Directory',
    },
    {
      href: '/colors',
      label: 'Colors',
    },
    {
      href: '/create',
      label: 'Create',
    },
    {
      href: '/typeset',
      label: 'Typeset',
    },
  ],
}

export interface Sponsor {
  name: string
  href: string
  logo: string
}

// Featured sponsors shown in the docs sidebar.
export const sponsors: Sponsor[] = [
  {
    name: 'Nexconn - Chat SDK (10k Free)',
    href: 'https://www.nexconn.ai/free-chat-api?utm_source=github_shadcn_vue',
    logo: '/sponsors/nexconn.png',
  },
]

export const META_THEME_COLORS = {
  light: '#ffffff',
  dark: '#09090b',
}
