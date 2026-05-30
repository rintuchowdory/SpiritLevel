export function exportCSV(logs) {
  const header = 'Timestamp,Mode,TiltX,TiltY,Compass,IsLevel'
  const rows = logs.map(l =>
    `"${l.time}",${l.mode},${l.tiltX},${l.tiltY},${l.compass ?? 0},${l.isLevel}`
  )
  const csv = [header, ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `spiritlevel-${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
