<script lang="ts" setup>
import { useSlideContext } from '@slidev/client'
import inaliaFavicon from '../assets/projects/inalia.svg'
import mnemorioFavicon from '../assets/projects/mnemorio.png'
import AdditionalContent from '../components/AdditionalContent.vue'
import BackgroundImage from '../components/BackgroundImage.vue'
import Card from '../components/Card.vue'
import Feedback from '../components/Feedback.vue'
import Footer from '../components/Footer.vue'
import { socials, website } from '../contants'

const { $frontmatter } = useSlideContext()
const followLinks = socials
  .filter(link => ['GitHub', 'LinkedIn'].includes(link.label))
  .map(link => ({ ...link, username: `@${link.href.split('/').pop()}` }))
</script>

<template>
  <div class="relative h-full slidev-layout outro2">
    <template v-if="$frontmatter.speakerProfile && $frontmatter.img">
      <BackgroundImage :img="$frontmatter.img" />
      <div class="closing-photo-shade absolute inset-0" aria-hidden="true" />
    </template>
    <div v-if="$frontmatter.speakerProfile" class="speaker-closing relative h-full grid grid-cols-[1fr_1.15fr] items-center gap-10">
      <section class="speaker-profile relative space-y-7" :class="{ 'speaker-profile-on-photo': $frontmatter.img }" aria-label="About the speaker">
        <div class="flex items-center gap-4">
          <img src="https://github.com/barbapapazes.png" alt="" class="size-18 rounded-2xl">
          <div>
            <div class="text-2xl font-semibold tracking-tight">
              Estéban Soubiran
            </div>
            <div class="theme-muted-text mt-1 text-base">
              Agent Builder at Takima
            </div>
          </div>
        </div>

        <div>
          <div class="theme-muted-text mb-3 text-sm">
            Founder of
          </div>
          <div class="flex flex-wrap items-center gap-3 text-lg font-semibold">
            <a href="https://inalia.app" target="_blank" rel="noopener noreferrer" class="project-badge !border-0">
              <img :src="inaliaFavicon" alt="" class="size-6">
              Inalia
            </a>
            <a href="https://mnemorio.app" target="_blank" rel="noopener noreferrer" class="project-badge !border-0">
              <img :src="mnemorioFavicon" alt="" class="size-5">
              Mnemorio
            </a>
          </div>
        </div>

        <div class="theme-muted-text flex items-center gap-4 whitespace-nowrap text-xs">
          <a :href="website.href" target="_blank" rel="noopener noreferrer" class="!border-0 !font-normal flex items-center gap-1.5">
            <span :class="website.icon" aria-hidden="true" />
            {{ website.text }}
          </a>
          <a v-for="link in followLinks" :key="link.label" :href="link.href" :aria-label="`${link.label}: ${link.username}`" target="_blank" rel="noopener noreferrer" class="!border-0 !font-normal flex items-center gap-1.5">
            <span :class="link.icon" aria-hidden="true" />
            {{ link.username }}
          </a>
        </div>
      </section>

      <Card class="relative text-black">
        <section class="text-center" aria-label="Stay in touch">
          <div class="flex flex-row items-start justify-center gap-7">
            <AdditionalContent :label="$frontmatter.additionalContentLabel ?? 'Subscribe to the newsletter'" />
            <Feedback
              v-if="$frontmatter.feedback !== false"
              :enable-placeholder="$frontmatter.feedbackPlaceholder !== false"
              :custom-feedback-url="$frontmatter.customFeedbackUrl"
              :label="$frontmatter.customFeedbackLabel ?? 'Share your feedback'"
            />
          </div>
        </section>
      </Card>
    </div>

    <div v-else class="h-full flex flex-col items-center justify-center gap-10 pb-8 text-center">
      <div>
        <h1 class="!mb-4 !text-6xl font-mono">
          Thank you!
        </h1>
        <div class="flex items-center justify-center gap-2 text-xl font-medium">
          <img src="https://github.com/barbapapazes.png" alt="" class="size-6 rounded-full">
          Estéban Soubiran
        </div>
        <div class="theme-muted-text mt-1 text-base">
          Agent Builder at Takima
        </div>
      </div>

      <div class="flex flex-row items-start justify-center gap-12">
        <Feedback
          v-if="$frontmatter.feedback !== false"
          :enable-placeholder="$frontmatter.feedbackPlaceholder !== false"
          :custom-feedback-url="$frontmatter.customFeedbackUrl"
          :label="$frontmatter.customFeedbackLabel ?? 'Share your feedback'"
        />
        <AdditionalContent :label="$frontmatter.additionalContentLabel ?? 'Get the next episodes'" />
      </div>
    </div>

    <Footer v-if="!$frontmatter.speakerProfile">
      <a :href="website.href" target="_blank" rel="noopener noreferrer" class="text-sm">
        {{ website.text }}
      </a>
    </Footer>
  </div>
</template>

<style scoped>
.closing-photo-shade {
  background: linear-gradient(90deg, rgb(0 0 0 / 45%), rgb(0 0 0 / 0%));
}

.speaker-profile-on-photo {
  color: white;
  text-shadow: 0 1px 12px rgb(0 0 0 / 25%);
}

.speaker-profile-on-photo .theme-muted-text {
  color: rgb(255 255 255 / 80%);
}

.project-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: 0.75rem;
  padding: 0.5rem 0.75rem;
  background: white;
  color: #171717;
  text-shadow: none;
}
</style>
