function findBalanceIndex(arr) {
    // Step 1: compute the total sum once - O(n).
    let total = 0;
    for (const num of arr) {
        total += num;
    }

    // Step 2: walk left to right, keeping a running sum of everything LEFT of i.
    // The sum to the RIGHT of i is then simply: total - leftSum - arr[i]
    // (everything, minus the left part, minus the element itself).
    // So each index is checked in O(1) -> the whole algorithm is O(n),
    // instead of O(n^2) if we re-summed both sides for every index.
    let leftSum = 0;
    for (let i = 0; i < arr.length; i++) {
        const rightSum = total - leftSum - arr[i];

        if (leftSum === rightSum) {
            console.log(i); // first balance index found
            return;
        }

        // Before moving to i + 1, the current element joins the left side.
        leftSum += arr[i];
    }

    console.log('no');
}

findBalanceIndex([1, 2, 3, 3]);
findBalanceIndex([1, 2]);
findBalanceIndex([1]);
findBalanceIndex([1, 2, 3]);
findBalanceIndex([10, 5, 5, 99, 3, 4, 2, 5, 1, 1, 4]);
