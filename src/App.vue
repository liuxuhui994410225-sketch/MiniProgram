<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'

onLaunch(() => {
  // #ifdef MP-WEIXIN
  checkUpdate()
  // #endif
})

// #ifdef MP-WEIXIN
/**
 * @brief Prompt the user to restart once a new version has been downloaded.
 */
function checkUpdate() {
  const updateManager = uni.getUpdateManager()
  updateManager.onUpdateReady(() => {
    uni.showModal({
      title: '更新提示',
      content: '新版本已准备好，是否重启应用？',
      success: (res) => {
        if (res.confirm) updateManager.applyUpdate()
      },
    })
  })
  updateManager.onUpdateFailed(() => {
    console.warn('[app] new version download failed')
  })
}
// #endif
</script>

<style lang="scss">
/* Global styles, applied to every page (not inside custom components on mini program) */
page {
  /* Wot UI theme color */
  --wot-color-theme: #{$color-primary};

  background-color: $color-bg;
  color: $color-text;
  font-size: 28rpx;
  line-height: 1.5;
}

.page {
  padding: $spacing-page;
  box-sizing: border-box;
}

.text-secondary {
  color: $color-text-secondary;
}

.mt-24 {
  margin-top: 24rpx;
}
</style>
