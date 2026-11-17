/**
 * OAvatar 头像 ARIA 契约测试。
 *
 * 覆盖：文本模式 role="img" 与可访问名称（aria-label 透传 / name 回退）；图片模式内部
 * img 的替代文本（alt prop / name / 'avatar' 回退链，空串按未传取默认兜底）；以及
 * aria-label 透传（落根）与 alt prop（走 img）两条独立通道互不掺值。
 */
import { test, expect, describe } from 'vitest';
import { render } from 'vitest-browser-vue';
import OAvatar from '../OAvatar.vue';
import { flush } from '../../../__tests__/_helpers/dom';

// 可直接加载的 1×1 透明 gif，避免图片加载失败触发 v-if 卸载 img
const IMG_URL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

describe('ARIA — OAvatar', () => {
  test('文本头像设 role="img" 与 aria-label', async () => {
    const screen = render(OAvatar, { props: { name: 'Alice' } });
    await flush();
    const el = screen.container.querySelector('.o-avatar') as HTMLElement;
    expect(el.getAttribute('role')).toBe('img');
    expect(el.getAttribute('aria-label')).toBe('Alice');
  });

  test('aria-label 透传时覆盖 name 作为可访问名称', async () => {
    const screen = render(OAvatar, { props: { name: 'Alice' }, attrs: { 'aria-label': '张三的头像' } });
    await flush();
    const el = screen.container.querySelector('.o-avatar') as HTMLElement;
    expect(el.getAttribute('aria-label')).toBe('张三的头像');
  });

  test('图片模式 alt prop 提供内部 img 的替代文本', async () => {
    const screen = render(OAvatar, { props: { url: IMG_URL, alt: '产品图' } });
    await flush();
    const img = screen.container.querySelector('.o-avatar img') as HTMLImageElement;
    expect(img.alt).toBe('产品图');
  });

  test('图片模式 alt 未传时回退链：name → avatar', async () => {
    const withName = render(OAvatar, { props: { url: IMG_URL, name: 'Alice' } });
    await flush();
    const namedImg = withName.container.querySelector('.o-avatar img') as HTMLImageElement;
    expect(namedImg.alt).toBe('Alice');

    const bare = render(OAvatar, { props: { url: IMG_URL } });
    await flush();
    const bareImg = bare.container.querySelector('.o-avatar img') as HTMLImageElement;
    expect(bareImg.alt).toBe('avatar');
  });

  test('图片模式 alt 空串按未传处理，取默认兜底值（裁决维持 ||）', async () => {
    const screen = render(OAvatar, { props: { url: IMG_URL, name: 'Alice', alt: '' } });
    await flush();
    const img = screen.container.querySelector('.o-avatar img') as HTMLImageElement;
    expect(img.alt).toBe('Alice');
  });

  test('aria-label 透传与 alt prop 是两条独立通道，互不掺值', async () => {
    const screen = render(OAvatar, {
      props: { url: IMG_URL, name: 'Alice', alt: '图片描述' },
      attrs: { 'aria-label': '根标签' },
    });
    await flush();
    // alt prop 通道：img 替代文本只来自 alt/name，不掺入透传的 aria-label 值
    const img = screen.container.querySelector('.o-avatar img') as HTMLImageElement;
    expect(img.alt).toBe('图片描述');
    // aria-label 透传通道：落根元素（图片模式模板不输出，用户显式透传直达根）
    const el = screen.container.querySelector('.o-avatar') as HTMLElement;
    expect(el.getAttribute('aria-label')).toBe('根标签');
  });
});
