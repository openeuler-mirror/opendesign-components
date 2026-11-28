<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted, nextTick, provide, Ref } from 'vue';
import { IconChevronLeft, IconChevronRight } from '../_utils/icons';
import Gallery from './effects/gallery';
import Toggle from './effects/toggle';
import { carouselInjectKey } from './provide';

import { carouselProps } from './types';
import Effect from './effects/effect';
import { useI18n } from '../locale';

const props = defineProps(carouselProps);

const emits = defineEmits<{
  /**
   * @zh-CN 幻灯片切换前触发
   * @en-US Triggered before the slide changes
   */
  (e: 'before-change', to: number, from: number): void;
  /**
   * @zh-CN 幻灯片切换完成时触发
   * @en-US Triggered when the slide change is complete
   */
  (e: 'change', to: number, from: number): void;
  /**
   * @zh-CN 当前激活的幻灯片索引变化时触发
   * @en-US Triggered when the active slide index changes
   */
  (e: 'update:activeIndex', value: number): void;
  /**
   * @zh-CN 自动播放暂停时触发
   * @en-US Triggered when auto play is paused
   */
  (e: 'pause', value: number): void;
}>();

const containerRef: Ref<HTMLElement | null> = ref(null);

const childrenLength = ref(0);
const registerItem = () => {
  childrenLength.value++;
};
const unregisterItem = () => {
  childrenLength.value++;
};
const total = computed(() => {
  childrenLength.value;
  return containerRef.value?.children.length ?? 0;
});

const isAutoPlay = ref(props.autoPlay);
watch(
  () => props.autoPlay,
  (a) => {
    isAutoPlay.value = a;
  },
);

const fixIndex = (idx: number) => {
  if (!total.value) {
    return idx;
  }
  const i = idx % total.value;
  return i >= 0 ? i : i + total.value;
};

const activeIndex = ref(props.activeIndex ? fixIndex(props.activeIndex) : 0);

// 指示器可访问名称：第 N / 共 M 张（读屏可定位当前幻灯片位置）
const { t } = useI18n();

watch(
  () => props.activeIndex,
  (v) => {
    activeIndex.value = v ?? 0;
  },
);

const initialized = ref(false);

const slidesRef = ref<HTMLElement | null>(null);

const slideElList = computed(() => {
  childrenLength.value;
  const c = containerRef.value?.children;
  return c ? Array.from(c).map((el) => el as HTMLElement) : null;
});

// gallery
let slidesInstance: InstanceType<typeof Effect> | null = null;
// 避免同一时间多次切换
let isChanging = false;

const activeSlideByIndex = (index: number): Promise<boolean> => {
  return new Promise((resolve) => {
    const to = fixIndex(index);
    const from = activeIndex.value;

    if (isChanging || !slideElList.value) {
      resolve(false);
      return;
    }

    // fix https://gitee.com/openeuler/opendesign-components/issues/I848XL?from=project-issue
    if (to === from) {
      resolve(true);
      return;
    }

    isChanging = true;

    if (slidesInstance) {
      activeIndex.value = to;
      emits('update:activeIndex', to);
      slidesInstance.active(to).then(() => {
        isChanging = false;
        resolve(true);
      });
    } else {
      isChanging = false;
      resolve(false);
    }
  });
};

let timer: number | null = null;
const isPlaying = ref(isAutoPlay.value);

const pausePlay = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
    isPlaying.value = false;
    emits('pause', activeIndex.value);
  }
};

// TODO 导出增加播放进度
const startPlay = () => {
  pausePlay();
  isPlaying.value = true;
  timer = window.setInterval(() => {
    activeSlideByIndex(activeIndex.value + 1);
  }, props.interval);
};

const resumePlay = () => {
  if (isAutoPlay.value) {
    setTimeout(() => {
      startPlay();
    }, 0);
  }
};

// 激活slide
const activeSlide = (index: number, resumeAutoPlay = true) => {
  // 停止自动播放
  pausePlay();
  return activeSlideByIndex(index).then((success) => {
    if (!success) {
      return;
    }

    // 恢复自动播放
    if (!props.pauseOnHover || resumeAutoPlay) {
      resumePlay();
    }
  });
};

// 更新时清理上一次的实例与监听
const clickListenerCleanups: Array<() => void> = [];
const cleanupClickListeners = () => {
  clickListenerCleanups.forEach((fn) => fn());
  clickListenerCleanups.length = 0;
};

// 优化复杂度 Complexity
const buildEffectOptions = () => ({
  activeClass: props.activeClass,
  onTouchstart: () => {
    pausePlay();
  },
  onTouchend: () => {
    // 恢复自动播放
    resumePlay();
  },
  onBeforeChange: (to: number, from: number) => {
    emits('before-change', to, from);
  },
  onChanged: (to: number, from: number) => {
    activeIndex.value = to;
    emits('update:activeIndex', to);
    emits('change', to, from);
  },
});

const bindClickListeners = (els: HTMLElement[]) => {
  els.forEach((el, idx) => {
    const handler = () => {
      if (idx !== activeIndex.value) {
        activeSlide(idx);
      }
    };
    el.addEventListener('click', handler);
    clickListenerCleanups.push(() => el.removeEventListener('click', handler));
  });
};

const initSlides = () => {
  if (!slideElList.value || !containerRef.value) {
    return;
  }

  // 重新初始化前清理上一次的实例与监听
  slidesInstance?.destroyed();
  slidesInstance = null;
  cleanupClickListeners();

  // 子元素数量变化后，更新activeIndex
  if (activeIndex.value >= slideElList.value.length) {
    activeIndex.value = fixIndex(activeIndex.value);
    emits('update:activeIndex', activeIndex.value);
  }

  let EffectType = null;
  switch (props.effect) {
    case 'gallery': {
      EffectType = Gallery;
      break;
    }
    case 'toggle': {
      EffectType = Toggle;
      break;
    }
    default: {
      EffectType = Gallery;
      break;
    }
  }
  if (EffectType) {
    slidesInstance = new EffectType(slideElList.value, containerRef.value, activeIndex.value, buildEffectOptions());
  }

  if (props.clickToSwitch) {
    bindClickListeners(slideElList.value);
  }

  initialized.value = true;
};

watch(
  () => props.autoPlay,
  (v) => {
    if (v) {
      startPlay();
    } else {
      pausePlay();
    }
  },
);
const init = () => {
  initSlides();
  if (isAutoPlay.value) {
    startPlay();
  }
};
onMounted(() => {
  if (!props.manualInit) {
    init();
  }
});
onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  slidesInstance?.destroyed();
  cleanupClickListeners();
});

// 子元素数量变化时重新初始化效果实例
watch(
  () => slideElList.value?.length ?? 0,
  async (now, prev) => {
    if (!initialized.value || now === prev) {
      return;
    }
    await nextTick();
    initSlides();
  },
);

provide(carouselInjectKey, {
  effect: props.effect,
  register: registerItem,
  unregister: unregisterItem,
});

const play = () => {
  isAutoPlay.value = true;
  startPlay();
};
const pause = () => {
  isAutoPlay.value = false;
  pausePlay();
};

const onHoverIn = () => {
  if (props.pauseOnHover) {
    pausePlay();
  }
};

const onHoverOut = () => {
  if (props.pauseOnHover) {
    resumePlay();
  }
};

defineExpose({
  /**
   * @zh-CN 初始化轮播组件
   * @en-US Initialize the carousel component
   */
  init: init,
  /**
   * @zh-CN 开始自动播放
   * @en-US Start auto play
   */
  play,
  /**
   * @zh-CN 暂停自动播放
   * @en-US Pause auto play
   */
  pause,
  /**
   * @zh-CN 切换到指定幻灯片
   * @en-US Switch to the specified slide
   */
  active: activeSlide,
});
</script>
<template>
  <div
    ref="slidesRef"
    class="o-carousel"
    role="region"
    :class="[
      {
        'o-carousel-visible': initialized,
        'o-carousel-click-to-switch': props.clickToSwitch,
        'o-carousel-hover-arrow': props.arrow === 'hover',
        'o-carousel-autoplay': isAutoPlay,
        'is-playing': isPlaying,
      },
      `o-carousel-effect-${props.effect}`,
    ]"
    :style="{
      '--carousel-interval': props.interval + 'ms',
    }"
    @mouseenter="onHoverIn"
    @mouseleave="onHoverOut"
  >
    <div class="o-carousel-wrap">
      <div ref="containerRef" :class="[`o-carousel-container-${props.effect}`]">
        <slot></slot>
      </div>
    </div>
    <div v-if="!props.hideIndicator" class="o-carousel-indicator-wrap" :class="props.indicatorWrapClass">
      <div
        v-for="(item, idx) in total"
        :key="item"
        class="o-carousel-indicator-item"
        :aria-label="t('carousel.slide', idx + 1, total)"
        :aria-current="item - 1 === activeIndex || undefined"
        :role="props.indicatorClick ? 'button' : undefined"
        @click="props.indicatorClick && activeSlide(idx)"
      >
        <slot name="indicator" :active="item - 1 === activeIndex" :index="idx">
          <div
            class="o-carousel-indicator-bar"
            :class="{
              'o-carousel-indicator-bar-selected': item - 1 === activeIndex,
            }"
          >
            <div class="o-carousel-indicator-line"></div>
          </div>
        </slot>
      </div>
    </div>
    <div v-if="props.arrow !== 'never'" class="o-carousel-arrow-wrap" :class="props.arrowWrapClass">
      <div @click="activeSlide(activeIndex - 1, false)">
        <slot name="arrow-prev">
          <div class="o-carousel-arrow-prev">
            <div class="o-carousel-arrow-icon">
              <slot name="arrow-prev-icon">
                <IconChevronLeft />
              </slot>
            </div>
          </div>
        </slot>
      </div>
      <div @click="activeSlide(activeIndex + 1, false)">
        <slot name="arrow-next">
          <div class="o-carousel-arrow-next">
            <div class="o-carousel-arrow-icon">
              <slot name="arrow-next-icon">
                <IconChevronRight />
              </slot>
            </div>
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>
