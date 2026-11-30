function plusMinusSum(arr) {
    // Start the expression and the result with the first element.
    let expression = String(arr[0]);
    let result = arr[0];

    for (let i = 1; i < arr.length; i++) {
        if (i % 2 === 1) {
            // Odd index -> add
            expression += ` + ${arr[i]}`;
            result += arr[i];
        } else {
            // Even index -> subtract
            expression += ` - ${arr[i]}`;
            result -= arr[i];
        }
    }

    console.log(`${expression} = ${result}`);
}

plusMinusSum([5, 10, 3]);
plusMinusSum([5, 15, 23, 56, 35, 3]);
plusMinusSum([5]);
