export function parseCsv(text) {
  const rows = []
  let row = []
  let cell = ''
  let quoted = false

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]
    if (character === '"' && quoted && text[index + 1] === '"') {
      cell += '"'
      index += 1
    } else if (character === '"') {
      quoted = !quoted
    } else if (character === ',' && !quoted) {
      row.push(cell.trim())
      cell = ''
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && text[index + 1] === '\n') index += 1
      row.push(cell.trim())
      if (row.some(Boolean)) rows.push(row)
      row = []
      cell = ''
    } else {
      cell += character
    }
  }
  if (quoted) throw new Error('The CSV has an unclosed quoted field.')
  row.push(cell.trim())
  if (row.some(Boolean)) rows.push(row)
  if (rows.length < 2) throw new Error('Add a header row and at least one member row to the CSV.')

  const headers = rows[0].map((header) => header.replace(/^\uFEFF/, '').toLowerCase().replace(/[^a-z0-9]/g, ''))
  const column = (names) => headers.findIndex((header) => names.includes(header))
  const indexes = {
    name: column(['name', 'fullname', 'membername']),
    email: column(['email', 'emailaddress']),
    phone: column(['phone', 'phonenumber', 'mobile', 'mobilephone']),
    branch: column(['branch', 'branchname', 'location']),
    id: column(['memberid', 'id', 'membershipnumber']),
  }
  if (indexes.name < 0) throw new Error('The CSV needs a Name or Full Name column.')
  return rows.slice(1).map((values, index) => {
    const name = values[indexes.name] || ''
    if (!name) throw new Error(`CSV row ${index + 2} is missing a member name.`)
    return {
      id: indexes.id >= 0 && values[indexes.id] ? values[indexes.id] : `MBR-${Date.now().toString().slice(-6)}-${index + 1}`,
      name,
      email: indexes.email >= 0 ? (values[indexes.email] || '') : '',
      phone: indexes.phone >= 0 ? (values[indexes.phone] || '') : '',
      branch: indexes.branch >= 0 ? (values[indexes.branch] || 'Unassigned') : 'Unassigned',
      status: 'Active',
      savings: 0,
    }
  })
}

function escapeCsvValue(value) {
  const text = String(value ?? '')
  const safeText = /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text
  return `"${safeText.replaceAll('"', '""')}"`
}

export function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map(escapeCsvValue).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
