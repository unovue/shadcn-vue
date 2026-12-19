<script setup lang="ts">
import { IconHeart } from '@tabler/icons-vue'
import { siteConfig, sponsors } from '@/lib/config'
import { Button } from '@/registry/new-york-v4/ui/button'

// Generated daily by sponsorkit in https://github.com/zernonia/sponsor
const sponsorsImage = 'https://raw.githubusercontent.com/zernonia/sponsor/main/sponsorkit/sponsors.circles.svg'
</script>

<template>
  <div class="flex shrink-0 flex-col gap-3 rounded-lg bg-muted/50 p-4 text-sm">
    <p class="text-xs font-medium text-muted-foreground">
      Sponsors
    </p>

    <a
      v-for="sponsor in sponsors"
      :key="sponsor.name"
      :href="sponsor.href"
      target="_blank"
      rel="sponsored noopener"
      class="flex flex-col items-center gap-3 rounded-md border bg-background p-4 text-center transition-colors hover:border-foreground/30"
    >
      <img
        :src="sponsor.logo"
        :alt="sponsor.name"
        width="80"
        height="80"
        loading="lazy"
        class="size-20 shrink-0 rounded-lg"
      >
      <span class="text-xs leading-snug font-medium text-foreground">
        {{ sponsor.name }}
      </span>
    </a>

    <a
      v-if="!sponsors.length"
      :href="siteConfig.links.sponsor"
      target="_blank"
      rel="noreferrer"
      class="flex h-16 items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
    >
      Your logo here
    </a>

    <Button variant="outline" size="sm" class="w-full shadow-none" as-child>
      <a :href="siteConfig.links.sponsor" target="_blank" rel="noreferrer">
        <IconHeart class="text-pink-500" />
        Become a sponsor
      </a>
    </Button>

    <p class="text-xs leading-relaxed text-muted-foreground">
      shadcn-vue is free and open source. Sponsorship keeps it maintained.
    </p>
  </div>
</template>
