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
      '/images/iopicworld.jpg',
      '/images/together.jpg',
      '/images/constructing.jpg',
      '/images/image1.png',
      '/images/image2.png',
      '/images/image3.png',
      '/images/tockenomics.jpg',
      '/images/noisestop.png',
      '/images/reslogistic.jpg',
      '/images/need&greed.jpg',
      '/images/image6.gif',
      '/images/image7.png',
      '/images/image8.png',
      '/images/image9.png',
      '/images/image10.png',
      '/images/image11.png',
      '/images/image12.png',
    ]);
  });
});
