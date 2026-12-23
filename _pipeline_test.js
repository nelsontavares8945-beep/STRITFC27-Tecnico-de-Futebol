function soma(a, b) {
  return a + b;
}

function media(arr) {
  // bug: divisao por zero quando arr vazio
  let total = 0;
  for (let i = 0; i <= arr.length; i++) { // off-by-one: deve ser <
    total += arr[i];
  }
  return total / arr.length;
}

module.exports = { soma, media };
