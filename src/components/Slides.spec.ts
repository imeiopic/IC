// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import Slides from './Slides.vue';

describe('Slides component', () => {
  it('uses contain scaling so full images are visible without cropping', () => {
    const wrapper = mount(Slides);
    const firstImage = wrapper.find('img.slide');

    expect(firstImage.exists()).toBe(true);
    expect(firstImage.attributes('style')).toContain('object-fit: contain');
    expect(firstImage.attributes('style')).toContain('object-position: center');
  });

  it('matches the original slideshow image deck', () => {
    const wrapper = mount(Slides);
    const renderedSrcs = wrapper.findAll('img.slide').map((image) => image.attributes('src'));

    expect(renderedSrcs).toEqual([
      'https://iopic.world/images/iopicworld.jpg',
      'https://iopic.world/images/together.jpg',
      'https://iopic.world/images/constructing.jpg',
      'https://iopic.world/images/inislogical.jpg',
      'https://iopic.world/images/itfly.jpg',
      'https://iopic.world/images/relogistic.jpg',
      'https://iopic.world/images/tockenomics.jpg',
      'https://iopic.world/images/image1.png',
      'https://iopic.world/images/image2.png',
      'https://iopic.world/images/image3.png',
      'https://iopic.world/images/noisestop.png',
      'https://iopic.world/images/reslogistic.jpg',
      'https://iopic.world/images/need&greed.jpg',
      'https://iopic.world/images/image6.png',
      'https://iopic.world/images/image7.png',
      'https://iopic.world/images/image8.png',
      'https://iopic.world/images/image9.png',
    ]);
  });
});
