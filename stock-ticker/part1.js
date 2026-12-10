const fs = require('fs');
const readline = require('readline');
const { MongoClient } = require('mongodb');

const DB_URL = 'mongodb+srv://eduardohernandeztufts_db_user:aCnS0Ceqr4xuZo7i@cluster0.o8ct3vq.mongodb.net/'

async function main() {
  const client = new MongoClient(DB_URL);

  try {
    await client.connect();
    const collection = client.db('Stock').collection('PublicCompanies');

    const rl = readline.createInterface({
      input: fs.createReadStream('companies-1.csv'),
    });

    let headerLine = true;
    for await (const line of rl) {
      // skip the header
      if (headerLine) {         
        headerLine = false;
        continue;
      }
      if (line.trim() === '') 
        continue;
    
      // display each line in the console
      console.log(line);

      // splits name, ticker, and price
      const parts = line.split(',');
      const doc = {
        company: parts[0].trim(),
        ticker: parts[1].trim(),
        price: parseFloat(parts[2]),
      };
      
      // insert into db 
      await collection.insertOne(doc);
    }

    console.log('Inserted Data');
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.close();
  }
}

main();