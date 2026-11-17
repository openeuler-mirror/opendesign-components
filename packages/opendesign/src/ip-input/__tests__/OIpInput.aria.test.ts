/**
 * OIpInput 组合输入 ARIA 契约测试。
 *
 * 根元素可访问名称走「读 attrs + computed 兑底」：
 * 用户透传 aria-label 优先，未传兑 i18n 默认词条。
 */
import { test, expect, describe } from 'vitest';
import { render } from 'vitest-browser-vue';
import OIpInput from '../OIpInput.vue';
import { flush } from '../../../__tests__/_helpers/dom';

describe('ARIA — OIpInput', () => {
  test('根设 role="group"', async () => {
    const screen = render(OIpInput, { props: { modelValue: '192.168.1.1' } });
    await flush();
    const el = screen.container.querySelector('.o-ip-input') as HTMLElement;
    expect(el.getAttribute('role')).toBe('group');
  });

  test('未传 aria-label 时回退 i18n 默认词条，透传时覆盖', async () => {
    const bare = render(OIpInput, { props: { modelValue: '192.168.1.1' } });
    await flush();
    expect((bare.container.querySelector('.o-ip-input') as HTMLElement).getAttribute('aria-label')).toBeTruthy();
    const explicit = render(OIpInput, { props: { modelValue: '192.168.1.1' }, attrs: { 'aria-label': '服务器地址' } });
    await flush();
    expect((explicit.container.querySelector('.o-ip-input') as HTMLElement).getAttribute('aria-label')).toBe('服务器地址');
  });

  test('透传空串 aria-label 为合法用户值，不换兑底词条', async () => {
    // 空串是显式清空语义，?? 不会把它换成 i18n 兑底
    const screen = render(OIpInput, { props: { modelValue: '192.168.1.1' }, attrs: { 'aria-label': '' } });
    await flush();
    expect((screen.container.querySelector('.o-ip-input') as HTMLElement).getAttribute('aria-label')).toBe('');
  });
});
