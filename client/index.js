const base = 'http://localhost:3000'
async function postData() {
  const response = await fetch(base + '/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      big: JSON.stringify('a'.repeat(20_000_000)),
    },
    body: JSON.stringify('a'.repeat(1_000_000)),
  })

  const body = await response.json()
  console.log(body)
}

async function attack() {
  for (let i = 0; i < 10; i++) {
    fetch(base + '/limite')
  }
}

// postData()
attack()
