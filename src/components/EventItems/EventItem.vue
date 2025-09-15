<template>
    <div :class="[isActive ? $style['item--active'] : $style['item--inactive']]">
        <div :class="$style['inner']">
            <div :class="$style['clip-helper']">
                <div>
                    <Transition name="inactive-content">
                        <div v-if="!isActive" class="event-item-inactive-content">
                            <div :class="$style['type']">
                              <div :class="$style['type-icon']">😢</div>
                              <div :class="$style['type-text']">{{ eventItem.type }}</div>
                            </div>
                        </div>
                    </Transition>
                    <Transition name="active-content">
                        <div v-if="isActive" class="event-item-active-content">
                            <div :class="$style['type']">
                              <div :class="$style['type-icon']">😢</div>
                              <div :class="$style['type-text']">{{ eventItem.type }}</div>
                            </div>
                            <div :class="$style['title']">{{ eventItem.title }}</div>
                            <div :class="$style['explanation']">
                              <div :class="$style['explanation-icon']">
                                💡
                              </div>
                              <div :class="$style['explanation-content']">
                                <div :class="$style['explanation-title']">Likely explanation</div>
                                <div :class="$style['explanation-text']">{{ eventItem.explanation }}</div>
                              </div>
                            </div>
                            <div :class="$style['recommendation']">
                              <div :class="$style['recommendation-icon']">
                                ⭐
                              </div>
                              <div :class="$style['recommendation-content']">
                                <div :class="$style['recommendation-title']">We recommend</div>
                                <div :class="$style['recommendation-text']">{{ eventItem.recommendation }}</div>
                              </div>
                            </div>
                            <div :class="$style['high-churn-events']">
                              <div :class="$style['high-churn-events-icon']">📋</div>
                              <div>High-Churn Events</div>
                            </div>
                        </div>
                    </Transition>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { EventItemType } from './types';
defineProps<{
    eventItem: EventItemType,
    isActive: boolean,
}>()
</script>

<style>
.active-content-enter-from {
  opacity: 0;
}
.active-content-enter-active {
  transition: all var(--duration) ease;
}
.active-content-enter-to {
  opacity: 1;
}
.active-content-leave-from {
  opacity: 1;
}
.active-content-leave-active {
  transition: all var(--duration) ease;
}
.active-content-leave-to {
  opacity: 0;
}

.inactive-content-enter-from {
  opacity: 0;
}
.inactive-content-enter-active {
  position: absolute;
  transition: all var(--duration) ease;
}
.inactive-content-enter-to {
  opacity: 1;
}
.inactive-content-leave-from {
  opacity: 1;
}
.inactive-content-leave-active {
  position: absolute;
  transition: all var(--duration)ease;
}
.inactive-content-leave-to {
  opacity: 0;
}
</style>

<style module>
.inner {
  padding: 40px;
  border: 1px solid #d5dadd;
  border-radius: 15px;
  background: #f6f7fa;
  cursor: pointer;
  width: 100%;
  height: 100%;
}
.clip-helper {
  overflow: hidden;
  width: 100%;
  height: 100%;
}
.type {
  display: flex;
  gap: 10px;
}
.title {
  font-size: 26px;
  font-weight: bold;
  margin-top: 35px;
  margin-bottom: 30px;
  transition: all var(--duration) ease;
}
.explanation,
.recommendation {
  display: flex;
  margin-bottom: 30px;
  gap: 10px;
}
.explanation-title,
.recommendation-title {
  color: #7096a7;
  margin-bottom: 10px;
  font-size: 15px;
}
.explanation-icon {
  font-size: 1.2em;
  margin-top: -1px;
}
.high-churn-events {
  background: #eff2f4;
  border: 1px solid #d3dbdf;
  border-radius: 15px;
  font-weight: bold;
  padding: 40px;
  width: fit-content;
  display: flex;
  gap: 10px;
}
.high-churn-events-icon {
  font-size: 1.2em;
  margin-top: -1px;
}
.item--active {
  .type-icon {
    font-size: 1.2em;
    margin-top: -1px;
  }
}
.item--inactive {
  .type-icon {
    font-size: 1.2em;
    margin-top: -1px;
  }
}
</style>