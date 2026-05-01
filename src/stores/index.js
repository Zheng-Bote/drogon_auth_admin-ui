import { store } from 'quasar/wrappers'
import { createPinia } from 'pinia'

/*
 * When adding new properties to stores, you should expose them where
 * they will be used. In this case, we're exposing Pinia itself.
 */

export default store((/* { ssrContext } */) => {
  const pinia = createPinia()

  // You can add Pinia plugins here
  // pinia.use(SomePiniaPlugin)

  return pinia
})
