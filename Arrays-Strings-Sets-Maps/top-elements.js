function extractTopElements(arr) {
    const result = [];
    let maxToTheRight = -Infinity;

    // Scan right to left. An element is "top" if it is strictly greater than
    // everything we have already seen (= everything to its right).
    for (let i = arr.length - 1; i >= 0; i--) {
        if (arr[i] > maxToTheRight) {
            result.push(arr[i]);
            maxToTheRight = arr[i];
        }
    }

    // Each collected element is bigger than the previous one,
    // so the result is already increasing - no sort needed.
    return result;
}

console.log(extractTopElements([1, 4, 3, 2]));
console.log(extractTopElements([14, 24, 3, 19, 15, 17]));
console.log(extractTopElements([41, 41, 34, 20]));
console.log(extractTopElements([27, 19, 42, 2, 13, 45, 48]));
