
const http = require('http');
const { MongoClient } = require('mongodb');

const mongoUrl = 'mongodb+srv://eduardohernandeztufts_db_user:aCnS0Ceqr4xuZo7i@cluster0.o8ct3vq.mongodb.net/'
const client = new MongoClient(mongoUrl);
const port = process.env.PORT || 8080;

// home page with search form
function homePage() {
  return `
    <h1>Stock Search</h1>
    <form method="GET" action="/process">
      <input type="text" name="search" required>
      <br><br>
      <input type="radio" name="searchType" value="ticker" checked> Ticker 
      <input type="radio" name="searchType" value="company"> Company Name 
      <br><br>
      <button type="submit">search</button>
    </form>
  `;
}

// process  page 
async function processPage(search, searchType) {
  const collection = client.db('Stock').collection('PublicCompanies');

  let query;
  if (searchType === 'ticker') {
    query = { ticker: search };
  } else {
    query = { company: search };
  }

  const results = await collection
    .find(query)
    .toArray();

  let html = '<h1>Results</h1>';

  if (results.length === 0) {
    console.log('no matches found');
    html += '<p>no matches found</p>';
  }

  // display in console and on page
  for (const item of results) {
    console.log(item.company + ', ' + item.ticker + ', ' + item.price);
    html += `<p>Company: ${item.company}<br>
             Ticker: ${item.ticker}<br>
             Price: $${item.price}</p>`;
  }

  html += '<a href="/">Search again</a>';
  return html;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://' + req.headers.host);

  res.writeHead(200, { 'Content-Type': 'text/html' });

  if (url.pathname === '/') {
    res.end(homePage());
  } else if (url.pathname === '/process') {
    const search = url.searchParams.get('search').trim();
    const searchType = url.searchParams.get('searchType');

    console.log('searching by ' + searchType + ': ' + search);
    res.end(await processPage(search, searchType));
  } else {
    res.end('<p>page not found</p>');
  }
});

client.connect().then(() => {
  server.listen(port, () => {
    console.log('Port: ' + port);
  });
});