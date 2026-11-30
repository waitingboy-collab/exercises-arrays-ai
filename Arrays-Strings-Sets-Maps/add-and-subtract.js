function addSubtractArray(arr) {
    let sumOriginal = 0;
    let sumModified = 0;
    const modified = [];

    for (let i = 0; i < arr.length; i++) {
        const value = arr[i];
        sumOriginal += value;

        // Use "=== 0" for the even check: in JS -5 % 2 is -1, so "=== 1" would miss negative odds.
        const newValue = value % 2 === 0 ? value + i : value - i;
        modified.push(newValue);
        sumModified += newValue;
    }

    console.log(modified);
    console.log(`Sum original: ${sumOriginal}`);
    console.log(`Sum modified: ${sumModified}`);
}

addSubtractArray([5, 15, 23, 56, 35]);
addSubtractArray([-5, 11, 3, 0, 2, 4]);
