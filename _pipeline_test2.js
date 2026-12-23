function soma(a, b) {
  return a + b;
}

function media(arr) {
  if (arr.length === 0) {
    return 0; // ou outro valor adequado para array vazio
  }
  let total = 0;
  for (let i = 0; i < arr.length; i++) {
    total += arr[i];
  }
  return total / arr.length;
}

module.exports = { soma, media };
