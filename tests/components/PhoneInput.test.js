import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import PhoneInput from '@/components/common/PhoneInput.vue';

describe('PhoneInput.vue', () => {
  it('formats Brazilian phone input and emits digits only', async () => {
    const wrapper = mount(PhoneInput, {
      props: { modelValue: '' },
    });

    const input = wrapper.find('input');
    await input.setValue('31999998888');

    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['31999998888']);
    expect(input.element.value).toBe('(31) 99999-8888');
    expect(wrapper.text()).not.toContain('INTL');
  });

  it('handles pasted international US number without truncating and shows INTL badge', async () => {
    const wrapper = mount(PhoneInput, {
      props: { modelValue: '' },
    });

    const input = wrapper.find('input');
    await input.setValue('+1 (917) 697-9353');

    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['+19176979353']);
    expect(input.element.value).toBe('+1 (917) 697-9353');

    await wrapper.setProps({ modelValue: '+19176979353' });
    expect(wrapper.text()).toContain('INTL');
    expect(input.element.value).toBe('+1 (917) 697-9353');
  });

  it('normalizes pasted +55 Brazilian number back to local BR digits', async () => {
    const wrapper = mount(PhoneInput, {
      props: { modelValue: '' },
    });

    const input = wrapper.find('input');
    await input.setValue('+55 (31) 99999-8888');

    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['31999998888']);
    expect(input.element.value).toBe('(31) 99999-8888');
    expect(wrapper.text()).not.toContain('INTL');
  });

  it('clears lone + on blur', async () => {
    const wrapper = mount(PhoneInput, {
      props: { modelValue: '+' },
    });

    await wrapper.find('input').trigger('blur');
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['']);
  });
});
