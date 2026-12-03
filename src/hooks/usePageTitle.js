import { useEffect } from 'react'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — AzureFit` : 'AzureFit — Move in clear air.'
  }, [title])
}
