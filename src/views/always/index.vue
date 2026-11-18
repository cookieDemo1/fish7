<template>
  <page-container>
    <div class="page-inner">
      <Tip />
      <div class="switch-list">
        <SwitchItem
          v-for="(item, index) in controlList"
          :key="index"
          class="switch-item-wrapper"
          :item="item"
        />
      </div>
    </div>
  </page-container>
</template>

<script setup lang="ts">
  import SwitchItem from './components/SwitchItem.vue'
  import Tip from './components/Tip.vue'
  import circulateIcon from '@/assets/newui/svg/icon-circulation-pump.svg'
  import oxygenIcon from '@/assets/newui/svg/icon-oxygen-pump.svg'
  import filterIcon from '@/assets/newui/svg/icon-microfilter.svg'
  import lightIcon from '@/assets/newui/svg/icon-light.svg'
  import heaterIcon from '@/assets/newui/svg/icon-heater.svg'
  import inletIcon from '@/assets/newui/svg/icon-water-inlet.svg'
  import drainIcon from '@/assets/newui/svg/icon-drain-valve.svg'

  // 按 DO 编号映射白色线性图标（与首页一致的 demo 图标）
  const iconMap: Record<number, string> = {
    1: circulateIcon,
    2: oxygenIcon,
    3: filterIcon,
    4: lightIcon,
    5: heaterIcon,
    6: lightIcon, // 杀菌灯暂无专属图标，沿用灯的图标
    7: inletIcon,
    8: drainIcon
  }

  const controlList = ref([])

  const { always, getAlways } = use.useMainStateAction('always')
  getAlways()

  watch(always, (newVal) => {
    let tempAlways = []
    newVal.forEach((item) => {
      const doNum = utils.getDoNum(item.do)
      tempAlways.push({ ...item, icon: iconMap[doNum] || constant.imgMap[item.icon_type]?.[2] })
    })
    controlList.value = tempAlways
  })
</script>

<style scoped lang="less">
  .page-inner {
    margin: 0 auto;
    padding: 20px;
    background-color: #1f2838;
    border-radius: 12px;
    height: 100%;
    overflow: auto;

    .switch-list {
      margin-top: 30px;
      display: flex;
      flex-direction: column;
      align-items: center;

      .switch-item-wrapper + .switch-item-wrapper {
        margin-top: 20px;
      }
    }
  }
</style>
