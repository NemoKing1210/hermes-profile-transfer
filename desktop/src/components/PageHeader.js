import * as sdk from '@hermes/plugin-sdk'
import { jsx } from 'react/jsx-runtime'

/** Page-owned controls projected into the workspace header, with an inline fallback. */
export function PageHeader({ children, id = 'hermes-profile-transfer:page-header' }) {
  const Host = sdk.WorkspacePageHeaderControl
  if (!Host) {
    return jsx('div', { className: 'hpt-page-header hpt-page-header--inline', children })
  }
  return jsx(Host, { id, children: jsx('div', { className: 'hpt-page-header', children }) })
}
