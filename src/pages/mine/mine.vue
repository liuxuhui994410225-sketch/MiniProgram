<template>
  <view class="page">
    <section-card title="账号">
      <view class="status">
        <text>登录状态：</text>
        <text :class="loggedIn ? 'status--on' : 'text-secondary'">{{ loggedIn ? '已登录' : '未登录' }}</text>
      </view>
      <view class="mt-24">
        <wd-button v-if="!loggedIn" type="primary" block :loading="loading" :disabled="!loginSupported" @click="onLogin">
          微信登录
        </wd-button>
        <wd-button v-else type="primary" plain block @click="onLogout">退出登录</wd-button>
      </view>
      <text v-if="!loginSupported" class="tip text-secondary">当前平台暂未接入登录，仅微信小程序可用</text>
    </section-card>

    <view class="mt-24">
      <section-card title="关于">
        <wd-cell-group>
          <wd-cell title="版本" :value="appVersion" />
        </wd-cell-group>
      </section-card>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { appVersion } from '@/config'
import { isLoggedIn, isLoginSupported, login, logout } from '@/utils/auth'
import { RequestError } from '@/utils/request'

const loginSupported = isLoginSupported()
const loggedIn = ref(false)
const loading = ref(false)

onShow(() => {
  loggedIn.value = isLoggedIn()
})

async function onLogin() {
  if (loading.value) return
  loading.value = true
  try {
    await login()
    loggedIn.value = true
    uni.showToast({ title: '登录成功', icon: 'success' })
  } catch (err) {
    console.error('[mine] login failed', err)
    // RequestError has already been toasted by the request layer
    if (!(err instanceof RequestError)) {
      uni.showToast({ title: '登录失败', icon: 'none' })
    }
  } finally {
    loading.value = false
  }
}

function onLogout() {
  logout()
  loggedIn.value = false
}
</script>

<style lang="scss" scoped>
.status {
  display: flex;
  align-items: center;
}

.status--on {
  color: $color-primary;
}

.tip {
  display: block;
  margin-top: 16rpx;
  font-size: 24rpx;
}
</style>
