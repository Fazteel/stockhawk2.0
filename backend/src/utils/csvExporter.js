export const convertToCSV = (headers, dataRows) => {
  // UTF-8 BOM for Excel compatibility
  let csv = '\uFEFF';

  // Add headers
  csv += headers.map((h) => `"${h.replace(/"/g, '""')}"`).join(',') + '\n';

  // Add rows
  dataRows.forEach((row) => {
    const formattedRow = row.map((cell) => {
      if (cell === null || cell === undefined) return '""';
      const cellStr = String(cell).replace(/"/g, '""');
      return `"${cellStr}"`;
    });
    csv += formattedRow.join(',') + '\n';
  });

  return csv;
};
