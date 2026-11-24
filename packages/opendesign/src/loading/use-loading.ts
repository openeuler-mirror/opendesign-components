import { h, render, isRef, Ref, watch, ComponentInternalInstance, onMounted } from 'vue';
import OLoading from './OLoading.vue';
import type { LoadingOptionT } from './v-loading';

const initLoading = (opt?: LoadingOptionT, el?: HTMLElement) => {
  const vnode = h(OLoading, Object.assign(opt || {}, { wrapper: el }));
  if (el) {
    render(vnode, el);
  }
  return vnode.component;
};

const useLoading = (opt?: LoadingOptionT, wrap: Ref<HTMLElement | undefined> | HTMLElement | string = 'body') => {
  let instance: ComponentInternalInstance | null = null;
  if (isRef(wrap)) {
    watch(
      () => wrap.value,
      (el) => {
        instance = initLoading(opt, el);
      },
      {
        immediate: true,
      },
    );
  } else if ((wrap as HTMLElement).nodeType === 1) {
    instance = initLoading(opt, wrap as HTMLElement);
  } else if (typeof wrap === 'string') {
    onMounted(() => {
      const el = document.querySelector(wrap);
      if (el) {
        instance = initLoading(opt, el as HTMLElement);
      }
    });
  }

  return {
    toggle(show?: boolean) {
      instance?.exposed?.toggle(show);
    },
  };
};

export default useLoading;
