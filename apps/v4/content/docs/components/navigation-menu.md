---
title: Navigation Menu
description: A collection of links for navigating websites.
component: true
links:
  doc: https://reka-ui.com/docs/components/navigation-menu
  api: https://reka-ui.com/docs/components/navigation-menu#api-reference
---

::component-preview
---
name: NavigationMenuDemo
description: A navigation menu component.
class: '[&_.preview]:!items-start [&_.preview]:p-4 [&_.preview]:pt-8 md:[&_.preview]:pt-16'
previewClass: h-96
---
::

## Installation

:::::code-tabs

:::tabs-list

  ::tabs-trigger{value="cli"}
  CLI
  ::

  ::tabs-trigger{value="manual"}
  Manual
  ::

:::

::tabs-content{value="cli"}

```bash
npx shadcn-vue@latest add navigation-menu
```

::

::::tabs-content{value="manual"}
  :::steps
    ::step
    Install the following dependencies:
    ::

    ```bash
    npm install reka-ui
    ```

    ::step
    Copy and paste the [GitHub source code](https://github.com/unovue/shadcn-vue/tree/dev/apps/v4/registry/new-york-v4/ui/navigation-menu) into your project.
    ::

    ::step
    Update the import paths to match your project setup.
    ::
  :::
::::

:::::

## Usage

```vue showLineNumbers
<script setup lang="ts">
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from '@/components/ui/navigation-menu'
</script>

<template>
  <NavigationMenu>
    <NavigationMenuList>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Item One</NavigationMenuTrigger>
        <NavigationMenuContent>
          <NavigationMenuLink>Link</NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
</template>
```

## Avatars

You can place an avatar inside `NavigationMenuTrigger`. The item keeps the same height while the image loads.

```vue
<NavigationMenuItem>
  <NavigationMenuTrigger>
    <Avatar>
      <AvatarImage src="/avatar.png" alt="Your profile" />
      <AvatarFallback>AB</AvatarFallback>
    </Avatar>
  </NavigationMenuTrigger>
</NavigationMenuItem>
```
