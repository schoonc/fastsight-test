<template>
  <main>
    <EventItems :items="eventItems" />
  </main>
</template>


<script setup lang="ts">
import type { EventItemType } from '@/components/EventItems/types';
import EventItems from '../components/EventItems/EventItems.vue'
import { ref } from 'vue';

const eventItems = ref<EventItemType[]>([{
  id: 1,
  type: 'Negative User Experience',
  title: 'Very Low Next Day Retention',
  explanation: 'A negative User Experience occurs during minute 1 of your onboarding',
  recommendation: `Pay close attention to the experience for cohorts Platform: iOS in Canada. 
    The negative experience is more prominent for them.`
}, {
  id: 2,
  type: 'Negative User Experience',
  title: 'Very Low Next Day Retention',
  explanation: 'A negative User Experience occurs during minute 1 of your onboarding',
  recommendation: `Pay close attention to the experience for cohorts Platform: iOS in Canada. 
    The negative experience is more prominent for them.`
}])
</script>