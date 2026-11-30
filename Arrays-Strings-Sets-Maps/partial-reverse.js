// ===== Version A: loop + unshift() (inactive, kept for reference) =====
// function partialReverseArray(n, arr) {
//     const result = [];
//     for (let i = 0; i < n; i++) {
//         // unshift() inserts at the front, so each new element pushes
//         // the previous ones to the right -> the order ends up reversed.
//         result.unshift(arr[i]);
//     }
//     console.log(result.join(' '));
// }

// ===== Version B: slice() + reverse() (active) =====
function partialReverseArray(n, arr) {
    // slice(0, n) copies the first n elements (the original array is untouched),
    // reverse() flips the copy in place, join(' ') makes it space-separated.
    console.log(arr.slice(0, n).reverse().join(' '));
}

partialReverseArray(3, [10, 20, 30, 40, 50]);
partialReverseArray(4, [-1, 20, 99, 5]);
partialReverseArray(2, ['one', 'two', 3, 4, 5]);
