<template>
  <div class="relative flex items-center w-full" :class="wrapperClass">
    <input
      :value="displayValue"
      v-bind="inputAttrs"
      class="form-input flex w-full resize-none overflow-hidden rounded-lg text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 h-12 px-4 py-3 text-base font-normal leading-normal transition-colors"
      :class="{
        'disabled:opacity-60 cursor-not-allowed': disabled,
        'pr-14': isInternational,
      }"
      :disabled="disabled"
      maxlength="25"
      placeholder="(DD) 99999-9999"
      title="Formato BR (DDD + número) ou internacional iniciando com + (ex: +1 917 697-9353)"
      type="tel"
      inputmode="tel"
      @input="onInput"
      @blur="onBlur"
    />
    <span
      v-if="isInternational"
      class="pointer-events-none absolute right-3 inline-flex items-center rounded bg-indigo-50 dark:bg-indigo-900/40 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700/60"
    >
      INTL
    </span>
  </div>
</template>

<script setup>
import { computed, useAttrs } from 'vue';
import { formatInternationalPhone, isInternationalPhone } from '../../utils/formatters';

defineOptions({ inheritAttrs: false });

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:modelValue']);
const attrs = useAttrs();

const wrapperClass = computed(() => attrs.class);
const inputAttrs = computed(() => {
  const rest = { ...attrs };
  delete rest.class;
  return rest;
});

const isBrazilWithDdi = (digits) =>
  digits.startsWith('55') && (digits.length === 12 || digits.length === 13);

const formatBrPhone = (value) => {
  if (!value) return '';
  let digits = String(value).replace(/\D/g, '');
  if (isBrazilWithDdi(digits)) {
    digits = digits.substring(2);
  }
  digits = digits.substring(0, 11);

  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.substring(0, 2)}) ${digits.substring(2)}`;
  if (digits.length <= 10) return `(${digits.substring(0, 2)}) ${digits.substring(2, 6)}-${digits.substring(6)}`;
  return `(${digits.substring(0, 2)}) ${digits.substring(2, 7)}-${digits.substring(7)}`;
};

const isInternational = computed(() => isInternationalPhone(props.modelValue));

const displayValue = computed(() => {
  if (!props.modelValue) return '';
  if (isInternational.value) {
    return formatInternationalPhone(props.modelValue);
  }
  return formatBrPhone(props.modelValue);
});

const onInput = (event) => {
  const raw = event.target.value;

  if (raw.trimStart().startsWith('+')) {
    const digits = raw.replace(/\D/g, '').substring(0, 15);
    if (isBrazilWithDdi(digits)) {
      const brDigits = digits.substring(2);
      event.target.value = formatBrPhone(brDigits);
      emit('update:modelValue', brDigits);
      return;
    }
    const normalized = digits ? `+${digits}` : '+';
    event.target.value = formatInternationalPhone(normalized);
    emit('update:modelValue', normalized);
    return;
  }

  let digits = raw.replace(/\D/g, '');
  if (isBrazilWithDdi(digits)) {
    digits = digits.substring(2);
  }
  digits = digits.substring(0, 11);

  event.target.value = formatBrPhone(digits);
  emit('update:modelValue', digits);
};

const onBlur = () => {
  if (props.modelValue === '+') {
    emit('update:modelValue', '');
  }
};
</script>
