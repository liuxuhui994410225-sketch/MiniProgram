<!--
  Card container with an optional title, description and two slots:
    - default slot: card body
    - "extra" slot: right side of the header
  Auto-registered by easycom (components/<name>/<name>.vue), no import needed.
-->
<template>
  <view class="card">
    <view v-if="title" class="card__header">
      <text class="card__title">{{ title }}</text>
      <slot name="extra" />
    </view>
    <text v-if="description" class="card__desc">{{ description }}</text>
    <view class="card__body">
      <slot />
    </view>
  </view>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    description?: string
  }>(),
  {
    title: '',
    description: '',
  },
)
</script>

<style lang="scss" scoped>
.card {
  padding: 32rpx;
  border-radius: $radius-card;
  background-color: $color-card;
}

.card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card__title {
  color: $color-text;
  font-size: 32rpx;
  font-weight: 600;
}

.card__desc {
  display: block;
  margin-top: 8rpx;
  color: $color-text-secondary;
  font-size: 26rpx;
}

.card__body {
  margin-top: 24rpx;
}
</style>
