import { TH } from './tableStyles'

interface Props {
  /** [label, right-aligned] */
  columns: [string, boolean][]
  /** Adds an unlabelled last column (row actions). */
  actions?: boolean
}

export function MetaTableHead({ columns, actions = false }: Props): React.JSX.Element {
  return (
    <thead>
      <tr>
        {columns.map(([label, right]) => (
          <th key={label} scope="col" className={right ? `${TH} text-right` : TH}>
            {label}
          </th>
        ))}
        {actions && (
          <th scope="col" className={`${TH} text-right`}>
            <span className="sr-only">Actions</span>
          </th>
        )}
      </tr>
    </thead>
  )
}
