export const generatePDF = (data: any, filename: string = 'mailbag.pdf') => {
  // Create a simple HTML content for PDF generation
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Mailbag Report</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .section { margin-bottom: 20px; }
        .bag-info { border: 1px solid #ccc; padding: 15px; margin-bottom: 15px; }
        .parcel-list { margin-top: 10px; }
        .parcel-item { padding: 5px; border-bottom: 1px solid #eee; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
        th { background-color: #f5f5f5; }
        .api-response { background-color: #f9f9f9; padding: 10px; margin: 10px 0; border-radius: 4px; }
        .json-data { font-family: monospace; font-size: 12px; white-space: pre-wrap; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Mailbag Report</h1>
        <p>Generated on: ${new Date().toLocaleString('vi-VN')}</p>
      </div>
      
      <div class="section">
        <h2>Summary</h2>
        <p>Total Bags: ${data.bags?.length || 0}</p>
        <p>Total Parcels: ${data.totalParcels || 0}</p>
        <p>Total Weight: ${data.totalWeight || 0}g</p>
      </div>

      <div class="section">
        <h2>Bag Details</h2>
        ${data.bags?.map((bag: any) => `
          <div class="bag-info">
            <h3>Bag: ${bag.BagNo}</h3>
            <p>Country: ${bag.CountryCode}</p>
            <p>Service: ${bag.ServiceType}</p>
            <p>Weight: ${bag.Weight}g</p>
            <p>Quantity: ${bag.Qty}</p>
          </div>
        `).join('') || ''}
      </div>

      <div class="section">
        <h2>Parcel Details</h2>
        <table>
          <thead>
            <tr>
              <th>Tracking Number</th>
              <th>Weight (g)</th>
            </tr>
          </thead>
          <tbody>
            ${data.parcels?.map((parcel: any) => `
              <tr>
                <td>${parcel.TrackingNo}</td>
                <td>${parcel.Weight}</td>
              </tr>
            `).join('') || ''}
          </tbody>
        </table>
      </div>
    </body>
      ${data.manifestResponse ? `
        <div class="section">
          <h2>AddManifest API Response</h2>
          <div class="api-response">
            <div class="json-data">${JSON.stringify(data.manifestResponse, null, 2)}</div>
          </div>
        </div>
      ` : ''}

      ${data.apiResponse ? `
        <div class="section">
          <h2>GetMailbag API Response</h2>
          <div class="api-response">
            <div class="json-data">${JSON.stringify(data.apiResponse, null, 2)}</div>
          </div>
        </div>
      ` : ''}
    </html>
  `;

  // Create a blob and download
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};