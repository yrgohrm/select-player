import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import App from '../App.vue'

describe('App', () => {
  it('renders touch surface and default status', () => {
    const wrapper = mount(App)

    expect(wrapper.find('[data-testid="touch-surface"]').exists()).toBe(true)
    expect(wrapper.get('[data-testid="status-text"]').text()).toContain(
      'Place at least two fingers',
    )
  })
})
