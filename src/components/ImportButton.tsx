import { importFile } from '../pages/importFile'
import { go } from '../router'
import { Icon } from './Icon'
import { toast, toastError } from './Toasts'

export const ImportButton = () => (
  <label className="btn">
    <input
      type="file"
      accept="application/json,.json"
      className="sr-only"
      onChange={async (e) => {
        const input = e.target
        const file = input.files?.[0]
        if (!file) return
        try {
          const portfolio = await importFile(file)
          toast(`Imported “${portfolio.name}”`)
          go(`edit/${portfolio.id}`)
        } catch (error) {
          toastError(error)
        }
        input.value = ''
      }}
    />
    <Icon name="upload" />
    Import
  </label>
)
