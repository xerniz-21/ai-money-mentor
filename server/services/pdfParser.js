import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');

export const parseCAMSStatement = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);

    // This is a naive implementation. Extracting real CAMS statements is complex and requires
    // extensive regex and logic based on the specific PDF structure. 
    // Here we will use Gemini AI for the actual heavy lifting by passing the PDF text to it,
    // or just return a structured mock if we are demoing.
    
    const lines = data.text.split('\n');
    const holdings = [];

    // Mock extraction logic for demo purposes as we rely on Gemini for complex analysis.
    let currentHolding = null;
    
    for (const line of lines) {
      // Very basic regex to find a fund name line... (in reality much more complex)
      if (line.includes('ISIN:')) {
         const parts = line.split('ISIN:');
         const fundName = parts[0].trim();
         const isin = parts[1].trim().substring(0, 12);
         currentHolding = {
           schemeName: fundName,
           isin: isin,
           transactions: []
         };
         holdings.push(currentHolding);
      }
      
      // Look for transactions (Date Description Amount Units NAV)
      const txnRegex = /^(\d{2}-[A-Za-z]{3}-\d{4})\s+(.+?)\s+(-?\d+\.\d{2})\s+(-?\d+\.\d{3})\s+(\d+\.\d+)/;
      const match = line.match(txnRegex);
      if (match && currentHolding) {
         currentHolding.transactions.push({
           date: new Date(match[1]),
           type: match[3].startsWith('-') ? 'redemption' : 'purchase',
           amount: parseFloat(match[3]),
           units: parseFloat(match[4]),
           nav: parseFloat(match[5])
         });
      }
    }

    return {
      text: data.text,
      parsedHoldings: holdings
    };
  } catch (error) {
    console.error("Error parsing PDF:", error);
    throw new Error("Failed to parse PDF statement.");
  }
};
