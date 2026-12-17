/**
 * Card container with an optional title, description and two slots:
 *   - default slot: card body
 *   - "extra" slot: right side of the header
 */
Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    title: {
      type: String,
      value: '',
    },
    description: {
      type: String,
      value: '',
    },
  },
})
