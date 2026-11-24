/**
 * v-loading 指令链路契约测试。
 *
 * 覆盖：对象值中未声明为组件 prop 的 key（如 aria-label）经 h() 自动进入 OLoading
 * 的 attrs，沿透传链落到加载层根元素——指令选项类型放宽（LoadingOptionT）的运行时
 * 佐证（零额外运行时代码）。
 */
import { test, expect, describe } from 'vitest';
import { render } from 'vitest-browser-vue';
import { h, withDirectives } from 'vue';
import { vLoading } from './v-loading';
import { flush } from '../../__tests__/_helpers/dom';

describe('v-loading — 指令选项透传链路', () => {
  test('对象值携带 aria-label 渲染后落到加载层根元素', async () => {
    const screen = render({
      setup() {
        return () => withDirectives(h('div', { class: 'v-loading-host' }, '内容'), [[vLoading, { visible: true, 'aria-label': '数据加载中' }]]);
      },
    });
    await flush();
    const layer = screen.container.querySelector('.o-loading') as HTMLElement;
    expect(layer).toBeTruthy();
    expect(layer.getAttribute('role')).toBe('status');
    expect(layer.getAttribute('aria-label')).toBe('数据加载中');
  });

  test('对象值未携带 aria-label 时加载层无该属性（无兜底干扰）', async () => {
    const screen = render({
      setup() {
        return () => withDirectives(h('div', { class: 'v-loading-host' }, '内容'), [[vLoading, { visible: true }]]);
      },
    });
    await flush();
    const layer = screen.container.querySelector('.o-loading') as HTMLElement;
    expect(layer).toBeTruthy();
    expect(layer.getAttribute('aria-label')).toBeNull();
  });
});
