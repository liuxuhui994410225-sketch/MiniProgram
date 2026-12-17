<template>
  <view class="page">
    <section-card title="项目框架已就绪" description="业务内容待定，在 src/pages/ 下新增页面即可开始开发。">
      <wd-button type="primary" block @click="goMine">前往「我的」</wd-button>
    </section-card>

    <view class="mt-24">
      <section-card title="运行环境">
        <wd-cell-group>
          <wd-cell title="平台" :value="platform" />
          <wd-cell title="模式" :value="mode" />
          <wd-cell title="接口地址" :value="config.baseURL" />
        </wd-cell-group>
      </section-card>
    </view>
  </view>
</template>

<script setup lang="ts">
import { config, mode, platform } from '@/config'

function goMine() {
  uni.switchTab({ url: '/pages/mine/mine' })
}
</script>
