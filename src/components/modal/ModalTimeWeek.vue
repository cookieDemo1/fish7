<template>
  <m-modal v-model="visible" :width="780">
    <div class="modal-content">
      <div class="modal-title">
        {{ item.type === 'add' ? $t('Add execution time') : $t('Edit execution time') }}
        <svg-icon class="right-icon" name="guanbib_button" @click="visible = false"></svg-icon>
      </div>
      <div class="modal-body">
        <m-form ref="formRef" class="form" :model="form" :rules="rules" style="height: 100%">
          <m-form-item label="" name="time">
            <div class="time-card">
              <div class="select-item">
                <div class="label">{{ $t('Time') }}</div>
                <m-time-picker v-model="form.time"></m-time-picker>
              </div>
            </div>
          </m-form-item>
          <m-form-item label="" name="week">
            <div class="week-card">
              <div class="week-item">
                <div class="label">{{ $t('Execution date') }}</div>
                <div class="week-checkbox-group">
                  <div
                    v-for="(item, index) in weekOptions"
                    :key="index"
                    class="week-button"
                    :class="{ active: form[`w${index + 1}`] == '1' }"
                    @click="form[`w${index + 1}`] = form[`w${index + 1}`] == '1' ? '' : '1'"
                  >
                    {{ item }}
                  </div>
                </div>
              </div>
            </div>
          </m-form-item>
        </m-form>
      </div>
      <div class="modal-footer">
        <a-button
          v-if="item.type === 'add'"
          type="link"
          class="button"
          style="color: #dae4e5"
          @click="visible = false"
          >{{ $t('Cancel') }}</a-button
        >
        <a-button v-else type="link" class="button" style="color: #ff5446" @click="onDelete">{{
          $t('Delete')
        }}</a-button>
        <a-button type="link" class="button" @click="onOk">{{ $t('Save') }}</a-button>
      </div>
    </div>
  </m-modal>
</template>

<script lang="ts" setup>
  const props = defineProps({
    modelValue: PropTypes.bool.def(false),
    item: PropTypes.object.def({})
  })

  const { t } = useI18n()
  const emit = defineEmits(['callback'])

  const autoTaskStore = store.useAutoTask()
  const { tempComposTask } = toRefs(autoTaskStore)

  const weekOptions = [t('Mo'), t('Tu'), t('We'), t('Th'), t('Fr'), t('Sa'), t('Su')]
  const rules = {
    time: [{ required: true, message: t('Please select time'), trigger: ['change', 'blur'] }],
    week: [
      {
        required: true,
        message: t('Please select date'),
        validator: (rule, value, callback) => {
          return new Promise<void>((resolve, reject) => {
            let flag = Object.keys(form).some((key) => {
              if (key != 'time') {
                return form[key]
              }
              return false
            })
            flag ? resolve() : reject()
          })
        },
        trigger: ['change', 'blur']
      }
    ]
  }
  const formData = {
    time: '',
    w1: '',
    w2: '',
    w3: '',
    w4: '',
    w5: '',
    w6: '',
    w7: ''
  }

  function resetAction() {
    Object.assign(
      form,
      props.item.type === 'add'
        ? {
            time: '',
            w1: '',
            w2: '',
            w3: '',
            w4: '',
            w5: '',
            w6: '',
            w7: ''
          }
        : tempComposTask.value.time[props.item.index]
    )
  }

  function onDelete() {
    visible.value = false
    tempComposTask.value.time.splice(props.item.index, 1)
  }
  function onOk() {
    okButton.value = true
    formRef.value
      .validate()
      .then(() => {
        visible.value = false
        if (props.item.type === 'add') {
          tempComposTask.value.time.push({ ...form })
        } else {
          tempComposTask.value.time.splice(props.item.index, 1, { ...form })
        }
        emit('callback', tempComposTask.value.time)
      })
      .catch((e) => {
        setTimeout(() => {
          okButton.value = false
        }, 600)
      })
  }

  const {
    visible,
    okButton,
    form,
    changeForm,
    formRef,
    onOk: onTempOk
  } = use.useForm(
    { props, emit },
    {
      formData,
      resetAction,
      actionName: props.item.type === 'add' ? 'postAutoTaskTimer' : 'putAutoTaskTimer'
    }
  )
</script>

<style lang="less" scoped>
  .modal-body {
    height: 320px;
  }

  .time-card {
    margin-top: 20px; // 与弹窗标题之间留出间距
    padding: 0 28px;
    height: 90px;
    background: #414a58;
    border-radius: 8px;

    .select-item {
      height: 90px;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .label {
        font-size: 20px;
        color: #dae4e5;
      }
    }
  }

  .week-card {
    padding: 28px;
    background: #414a58;
    border-radius: 8px;

    .week-item {
      .label {
        margin-bottom: 30px;
        font-weight: bold;
        font-size: 20px;
        color: #dae4e5;
      }
      .week-checkbox-group {
        width: 100%;
        display: flex;
        justify-content: space-around;
        align-items: center;
        .week-button {
          position: relative;
          cursor: pointer;
          width: 80px;
          height: 40px;
          border-radius: 32px;
          background: fade(#ffffff, 20%);
          font-size: 14px;
          color: #dae4e5;
          display: flex;
          justify-content: center;
          align-items: center;
          & + .week-button {
            margin-left: 16px;
          }
          &.active {
            background: #45b1ff;
            color: #000916;
          }
        }
      }
    }
  }
</style>
